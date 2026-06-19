#!/usr/bin/env bash
# End-to-end smoke test of the full order lifecycle
set -e
API=http://localhost:4000

echo "== 1. Customer login =="
CUST=$(curl -s -X POST $API/auth/otp/verify -H 'content-type: application/json' \
  -d '{"phone":"9000000001","otp":"1234","role":"customer","name":"Priya Singh"}')
echo "$CUST" | head -c 200; echo
CUST_ID=$(echo "$CUST" | grep -oE '"id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Customer id: $CUST_ID"

echo "== 2. Customer places order =="
ORDER=$(curl -s -X POST $API/orders -H 'content-type: application/json' \
  -d "{\"customerId\":\"$CUST_ID\",\"customerName\":\"Priya Singh\",\"customerPhone\":\"9000000001\",\"customerArea\":\"MP Nagar Z2\",\"storeId\":\"st-001\",\"payment\":\"COD\",\"items\":[{\"productId\":\"st-001-milk\",\"name\":\"Amul Milk\",\"qty\":2,\"price\":28,\"unit\":\"500 ml\"},{\"productId\":\"st-001-bread\",\"name\":\"Brown Bread\",\"qty\":1,\"price\":45,\"unit\":\"400 g\"}]}")
OID=$(echo "$ORDER" | grep -oE '"id":"IK[0-9]+' | head -1 | cut -d'"' -f4)
OTP=$(echo "$ORDER" | grep -oE '"otp":"[0-9]+' | head -1 | cut -d'"' -f4)
echo "Placed: $OID  delivery OTP: $OTP"

echo "== 3. Kirana login & accept =="
curl -s -X POST $API/auth/otp/verify -H 'content-type: application/json' -d '{"phone":"9876511111","otp":"1234","role":"kirana"}' >/dev/null
curl -s -X POST $API/orders/$OID/accept >/dev/null
echo "accepted"
curl -s -X POST $API/orders/$OID/packed >/dev/null
echo "packed"

echo "== 4. Delivery partner accepts & picks =="
curl -s -X POST $API/auth/otp/verify -H 'content-type: application/json' -d '{"phone":"9876544441","otp":"1234","role":"delivery"}' >/dev/null
curl -s -X POST $API/orders/$OID/assign -H 'content-type: application/json' -d '{"partnerId":"dp-01"}' >/dev/null
echo "assigned"
curl -s -X POST $API/orders/$OID/picked >/dev/null
echo "picked"

echo "== 5. Delivery enters OTP =="
curl -s -X POST $API/orders/$OID/deliver -H 'content-type: application/json' -d "{\"otp\":\"$OTP\"}" >/dev/null
echo "delivered"

echo "== 6. Final state =="
curl -s $API/orders/$OID | head -c 600; echo

echo "== 7. Admin overview =="
curl -s $API/admin/overview | head -c 300; echo

echo
echo "== 8. Negative test: wrong OTP rejected =="
curl -s -X POST $API/orders/$OID/deliver -H 'content-type: application/json' -d '{"otp":"0000"}' | head -c 200; echo
echo "== 9. Negative test: wrong login OTP rejected =="
curl -s -X POST $API/auth/otp/verify -H 'content-type: application/json' -d '{"phone":"1","otp":"9999","role":"customer"}' | head -c 200; echo
