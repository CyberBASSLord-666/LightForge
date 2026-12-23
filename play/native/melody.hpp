#pragma once
#include "cues.hpp"
#include "scnet_fft.hpp"

#include <algorithm>
#include <cmath>
#include <complex>
#include <numbers>
#include <stdexcept>
#include <vector>

namespace lf {
struct MelodyEvent {
    std::uint64_t frame;
    int lane, strength, midi, pan;
};

// One dominant pitched entrance at a time in each separated stream. The
// MIDI number describes the emerging pitch, not the identity of a player.
// Keep only a short sliding spectrum and a bounded list of points per lane.
class Melody {
    using Frame = std::uint64_t;
    using Complex = std::complex<float>;
    static constexpr int fft = 1024, window = 768, hop = 110, bins = 410;
    static constexpr Frame stride = 4 * hop;
    static constexpr Frame separation = rate * 9 / 100;
    static constexpr std::size_t limit = 4096;
    static constexpr float binHz = float(rate) / (4 * fft);

    struct Spectrum {
        std::array<float, bins> level{}, balance{};
        float energy = 0;
        int maximum(int center, int radius) const {
            int best = std::max(1, center - radius);
            for (int i = best + 1; i <= std::min(center + radius, bins - 1); ++i)
                if (level[i] > level[best]) best = i;
            return best;
        }
        float frequency(int k) const {
            // Interpolate the Hann peak in log amplitude.
            const float a = std::log(level[k-1] + 1e-8f), b = std::log(level[k] + 1e-8f);
            const float c = std::log(level[k+1] + 1e-8f);
            const float curve = a - 2*b + c;
            return k + (curve < -1e-6f ? std::clamp(.5f*(a-c)/curve, -.5f, .5f) : 0.f);
        }
    };

    struct Stream {
        Frame cursor = 0, width = 0;
        int rawAt = 0, writeAt = 0, pending = 0, current = 0;
        std::array<Stereo,10> raw{};
        std::array<Complex,window> samples{};
        std::array<Spectrum,8> recent{};
        float reference = .005f;
        float pendingPeak = 0;
        Frame cluster = 0;
        std::vector<MelodyEvent> points;

        // Progressively coarsen the time bins only for very long or dense
        // material. The final chorus has the same opportunity as the intro.
        void compact() {
            width = width ? width * 2 : 2 * separation;
            std::size_t count = 0;
            for (const auto p : points) {
                if (count && points[count-1].frame / width == p.frame / width) {
                    if (p.strength > points[count-1].strength) points[count-1] = p;
                } else points[count++] = p;
            }
            points.resize(count);
        }

        void propose(MelodyEvent event, float peak) {
            if (!points.empty() && event.frame - points.back().frame < separation) {
                // Compare raw changes near the same attack. Choosing by
                // normalized strength alone would prefer the quiet pre-roll.
                if (event.frame - cluster < 5*stride && peak > pendingPeak) {
                    points.back() = event;
                    pendingPeak = peak;
                }
                return;
            }
            if (!points.empty() && points.back().midi == event.midi &&
                event.frame - points.back().frame < rate / 3 && event.strength < 480) return;
            cluster = event.frame;
            pendingPeak = peak;
            while (points.size() >= limit) compact();
            if (width && !points.empty() && points.back().frame / width == event.frame / width) {
                if (event.strength > points.back().strength) points.back() = event;
            } else points.push_back(event);
        }
    };

    struct State {
        std::array<Stream,2> streams{};
        std::array<Complex,fft> row{};
        detail::ButterflyPlan<float, fft> plan;
        std::array<float,window> hann{};
        State() {
            for (int i=0;i<window;++i)
                hann[i] = (2.f-2.f*std::cos(2.f*std::numbers::pi_v<float>*i/window))/window;
        }

        // A real stereo pair shares one complex transform. Magnitude and
        // pan use both powers, so opposite phase cannot erase a note.
        void spectrum(const Stream& s, Spectrum& dest) {
            for (int i=0;i<window;++i) row[plan.reversal[i]] = s.samples[(s.writeAt+i)%window] * hann[i];
            for (int i=window;i<fft;++i) row[plan.reversal[i]] = {};
            plan.apply<false>(row);
            dest.energy=0;
            for (int i=1;i<bins;++i) {
                const auto a=row[i], b=std::conj(row[fft-i]);
                const float left=.25f*std::norm(a+b), right=.25f*std::norm(a-b);
                dest.level[i]=std::sqrt(left+right);
                dest.balance[i]=(right-left)/(left+right+1e-20f);
                if (i>=5) dest.energy+=left+right;
            }
        }

        void analyze(Stream& s, int lane, Frame clock) {
            auto& future=s.recent[s.current];
            spectrum(s,future);
            const auto& after=s.recent[(s.current+5)%8];
            const auto& before=s.recent[(s.current+1)%8];
            s.current=(s.current+1)%8;
            // Account for window centre, 50 ms of look-ahead and the
            // decimation filter's 4.5-sample group delay on the PCM clock.
            constexpr Frame delay=5*stride+2*window+1;
            if (clock+2*stride<delay || after.energy<1e-5f || future.energy<1e-5f) return;
            const Frame at=clock>delay ? clock-delay : 0;
            if (at>=s.cursor) return;
            const float total=std::sqrt(after.energy);
            s.reference+= (total-s.reference)*(total>s.reference ? .1f : .012f);
            float best=0;
            MelodyEvent hit{};
            // A changing pitched line must form a narrow peak and survive
            // in the next spectrum. Reject broadband transients, sustained
            // notes and tiny frame-to-frame changes from vibrato.
            for (int k=5;k<=195;++k) {
                const float amp=after.level[k];
                if (amp<.002f || amp<.035f*s.reference || amp<after.level[k-1] || amp<=after.level[k+1]) continue;
                const int next=future.maximum(k,1);
                const float sustained=future.level[next];
                if (sustained<.54f*amp || (next==k-1 && future.level[next-1]>sustained) ||
                    (next==k+1 && future.level[next+1]>sustained)) continue;
                const float old=before.level[before.maximum(k,1)];
                const float f=future.frequency(next);
                const float leading=after.frequency(k);
                if (f < 72.f/binHz || std::abs(f-leading) > .22f+.025f*f) continue;
                // At the bottom of the range also check the intervening
                // pitch to reject sharp low drum sweeps.
                if (f<180.f/binHz) {
                    const auto& middle=s.recent[(s.current+5)%8];
                    const int mid=middle.maximum(k,1);
                    if (std::abs(middle.frequency(mid)-f)>.04f*f) continue;
                }
                // At low frequencies, connected notes can fall in adjacent
                // bins. A stable step in the dominant line is an entrance
                // even if its amplitude remains unchanged.
                float motion=0;
                if (amp<1.5f*old && amp*amp>.18f*after.energy &&
                    sustained*sustained>.18f*future.energy && std::abs(f-leading)<.025f*f) {
                    const int prev=before.maximum(k,3);
                    if (before.level[prev]*before.level[prev]>.18f*before.energy) {
                        const float distance=std::abs(before.frequency(prev)-f)/f;
                        if (distance>.084f) motion=amp*std::min(.9f,4.f*distance);
                    }
                }
                if (amp<1.5f*old && motion==0) continue;
                float rise=std::max(motion,amp-old), support=amp, power=sustained*sustained;
                for (int h=2;h<=5;++h) {
                    const int index=int(std::lround(h*f));
                    if (index+2>=bins) break;
                    const int pos=after.maximum(index,1);
                    const float weight=1.f/std::sqrt(float(h));
                    const float gain=after.level[pos]-before.level[before.maximum(index,2)];
                    if (gain<=0) continue;
                    rise+=weight*gain;
                    support+=weight*after.level[pos];
                    const float overtone=future.level[future.maximum(index,1)];
                    power+=overtone*overtone*.5f;
                }
                const float tonality=power/future.energy;
                if (tonality<.052f || rise<=best) continue;
                const int midi=int(std::lround(69.f+12.f*std::log2(f*binHz/440.f)));
                if (midi<30 || midi>96) continue;
                const float novelty=rise/support;
                const float prominence=std::min(1.f,rise/std::max(.008f,.42f*s.reference));
                const float tone=std::min(1.f,tonality/.25f);
                const float strength=.45f*novelty+.35f*prominence+.2f*tone;
                best=rise;
                hit={at,lane,std::clamp(int(std::lround(1000.f*strength)),1,1000),midi,
                      std::clamp(int(std::lround(1000.f*future.balance[next])),-1000,1000)};
            }
            if (best>0) s.propose(hit,best);
        }

        void sample(Stream& s, int lane, Frame clock, Stereo value) {
            s.raw[s.rawAt]=value;
            s.rawAt=(s.rawAt+1)%10;
            if (clock%4) return;
            // Three cascaded length-four moving averages, evaluated only
            // at each retained sample (11.025 kHz).
            constexpr float coef[]{1,3,6,10,12,12,10,6,3,1};
            Complex out{};
            for (int i=0;i<10;++i) {
                const auto& in=s.raw[(s.rawAt+i)%10];
                out+=Complex{in[0],in[1]}*(coef[i]/64.f);
            }
            s.samples[s.writeAt]=out;
            s.writeAt=(s.writeAt+1)%window;
            if (++s.pending==hop) {
                s.pending=0;
                analyze(s,lane,clock);
            }
        }
    };
    std::unique_ptr<State> state=std::make_unique<State>();
public:
    void write(Lane lane, Frame first, std::span<const Stereo> frames) {
        if (!state || (lane!=Lane::vocals && lane!=Lane::other))
            throw std::runtime_error("Invalid melody lane");
        auto& stream=state->streams[unsigned(lane)-6];
        if (first!=stream.cursor || first>Frame(rate)*14400 || frames.size()>Frame(rate)*14400-first)
            throw std::runtime_error("Invalid melody clock");
        for (auto pair:frames) {
            if (!std::isfinite(pair[0]) || !std::isfinite(pair[1]) ||
                std::max(std::abs(pair[0]),std::abs(pair[1]))>16)
                throw std::runtime_error("Invalid melody sample");
            state->sample(stream,int(lane),++stream.cursor,pair);
        }
    }

    std::vector<MelodyEvent> finish() {
        if (!state) throw std::runtime_error("Melody already finalized");
        auto& streams=state->streams;
        for (int i=0;i<2;++i) {
            auto& s=streams[i];
            if (s.cursor) for (Frame j=1;j<=9*stride;++j) state->sample(s,i+6,s.cursor+j,{});
        }
        while (streams[0].points.size()+streams[1].points.size()>limit) {
            auto& a=streams[0]; auto& b=streams[1];
            (a.points.size()>b.points.size()?a:b).compact();
        }
        std::vector<MelodyEvent> out;
        for (auto& s:streams) out.insert(out.end(),s.points.begin(),s.points.end());
        std::sort(out.begin(),out.end(),[](const auto& a,const auto& b) {
            return a.frame<b.frame || (a.frame==b.frame && a.lane<b.lane);
        });
        state.reset();
        return out;
    }
};
} // namespace lf
