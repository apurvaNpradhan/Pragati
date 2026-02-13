# zenkai

aws s3api list-objects-v2 \
 --bucket exercise-assets \
 --prefix "//png" \
 --query 'Contents[].Key' \
 --output text \
 --endpoint-url <https://406d2fb1028abb2bfbe666fbe7ba2521.r2.cloudflarestorage.com> \
 --region auto | while read key; do
new_key=$(echo "$key" | sed 's#^//png#/png#')
echo "$key --> $new_key"
done
