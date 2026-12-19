"""Use the pinned fixture installer on both reviewed GitHub Ubuntu 24.04 images."""
import sys

if __package__:
    from . import prepare_fixture_decoder as decoder
else:
    import prepare_fixture_decoder as decoder

# actions/runner-images@869a8c5bac4db14fb1aa56a3a3aa28db5b23e253
# images/ubuntu/scripts/build/configure-apt-sources.sh, Ubuntu 24.04 20261129.29
AWS_FIRST = b'http://us-east-2.ec2.archive.ubuntu.com/ubuntu/\tpriority:1\n'
AWS_MIRRORS = (AWS_FIRST +
               b'https://archive.ubuntu.com/ubuntu/\tpriority:2\n'
               b'https://security.ubuntu.com/ubuntu/\tpriority:3\n')
_pinned_source = decoder.canonical_source


def canonical_source(raw, distribution, architecture, mirror_raw=None):
    # The pinned parser recognizes the Azure list and discards its first choice.
    # Adapt only its in-memory validation input. Both lists yield the same HTTPS
    # sources. The installer records and rechecks the actual files verbatim.
    if mirror_raw == AWS_MIRRORS:
        mirror_raw = mirror_raw.replace(AWS_FIRST, b'http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\n', 1)
    return _pinned_source(raw, distribution, architecture, mirror_raw)


if __name__ == '__main__':
    # Scope the adapter to this consumer process. The original installer is
    # part of the historical inference proof and must remain byte-identical.
    decoder.canonical_source = canonical_source
    decoder.main(sys.argv[1:])
