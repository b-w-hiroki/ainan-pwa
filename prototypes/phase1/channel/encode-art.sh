#!/bin/sh
# Optional: rebuild runtime PNG derivatives with ImageMagick 7 + libwebp.
# Reference: ImageMagick 7.1.1-43 and libwebp 1.5.0. No art tooling for build.py.
set -eu
cd "$(dirname "$0")/assets"
case "${1:-}" in
    '') mkdir -p lite ;;
    --check) ;;
    *) echo "Usage: $0 [--check]" >&2; exit 2 ;;
esac

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Keep existing WebPs untouched. Exact retains RGB even at fully transparent pixels.
for stem in CastMid FightMid Idle Release SadSlump Windup catchSheet; do
    file="$stem.png"
    out="lite/$stem.webp"
    candidate="$out"
    if [ "${1:-}" != --check ]; then
        candidate="$tmp/$stem.webp"
        magick "$file" -strip -quality 100 -define webp:lossless=true \
            -define webp:exact=true -define webp:method=6 "$candidate"
    fi
    src_size=$(magick identify -format '%wx%h' "$file")
    dst_size=$(magick identify -format '%wx%h' "$candidate")
    magick "$file" -depth 8 rgba:"$tmp/src"
    magick "$candidate" -depth 8 rgba:"$tmp/dst"
    if [ "$src_size" != "$dst_size" ] || ! cmp -s "$tmp/src" "$tmp/dst"; then
        echo "Dimensions or RGBA bytes changed in $out" >&2
        exit 1
    fi
    if [ "${1:-}" != --check ]; then
        mv "$candidate" "$out"
    fi
    echo "$out  $src_size  RGBA identical  $(wc -c < "$file") -> $(wc -c < "$out") bytes"
done
