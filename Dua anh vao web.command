#!/bin/bash
# Bấm đúp file này trong Finder để đưa ảnh từ anh-moi/ vào trang web.
# Giống hệt lệnh: python3 cong-cu/dua-anh-vao-web.py
cd "$(dirname "$0")" || exit 1
python3 cong-cu/dua-anh-vao-web.py "$@"
echo
read -n 1 -s -r -p "Xong. Bấm phím bất kỳ để đóng cửa sổ."
echo
