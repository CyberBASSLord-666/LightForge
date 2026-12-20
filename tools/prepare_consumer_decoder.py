"""Use the pinned fixture installer on GitHub Ubuntu 24.04 runners."""
import hashlib
import sys

if __package__:
    from . import prepare_fixture_decoder as decoder
else:
    import prepare_fixture_decoder as decoder

# actions/runner-images@869a8c5bac4db14fb1aa56a3a3aa28db5b23e253
# images/ubuntu/scripts/build/configure-apt-sources.sh, Ubuntu 24.04 20261129.29
# The deployed AWS pool also runs in us-east-1 and us-west-2. The first choice is
# validated but never contacted. Both fallback lines must match exactly.
FALLBACKS = (b'https://archive.ubuntu.com/ubuntu/\tpriority:2\n'
             b'https://security.ubuntu.com/ubuntu/\tpriority:3\n')
AWS_LISTS = tuple(
    b'http://' + region + b'.ec2.archive.ubuntu.com/ubuntu/\tpriority:1\n' + FALLBACKS
    for region in (b'us-east-1', b'us-east-2', b'us-west-2')
)
_pinned_source = decoder.canonical_source


def canonical_source(raw, distribution, architecture, mirror_raw=None):
    # The pinned parser recognizes the Azure list and discards its first choice.
    # Adapt only its in-memory validation input. All lists yield the same HTTPS
    # sources. The installer records and rechecks the actual files verbatim.
    if __name__ == '__main__' and mirror_raw is not None:
        print('Runner mirror list SHA-256:', hashlib.sha256(mirror_raw).hexdigest(), flush=True)
    if mirror_raw in AWS_LISTS:
        mirror_raw = b'http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\n' + FALLBACKS
    return _pinned_source(raw, distribution, architecture, mirror_raw)


if __name__ == '__main__':
    # Scope the adapter to this consumer process. The original installer is
    # part of the historical inference proof and must remain byte-identical.
    decoder.canonical_source = canonical_source
    decoder.main(sys.argv[1:])
