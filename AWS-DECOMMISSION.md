# Decommissioning the old AWS backend

AARANYA now runs entirely on **Vercel + Supabase**. The Lambda/DynamoDB/Cognito
backend has been removed from this repository (it remains in git history at commit
`d4c9f50` if you ever need to read it), but **the AWS resources themselves are still
running in your account**. Nothing here has been deleted for you.

Until you run the commands below you keep paying for one thing: the Secrets Manager
secret, roughly **$0.40 per month**. Everything else sat inside the free tier.

## What is still live in `ap-south-1`

| Resource | Identifier |
|---|---|
| HTTP API Gateway | `52e8sjfcp0` (`aaranya-api`) |
| Lambda functions | 10, named `aaranya-*` |
| DynamoDB tables | 9, named `aaranya-*` |
| Cognito user pool | `ap-south-1_RycmYFmKc` |
| S3 media bucket | `aaranya-media-40a233` |
| CloudFront distribution | `E3H9KDMVRTOY29` (`d2wpw6wxp38zdc.cloudfront.net`) |
| Origin Access Control | `E2MH2ADBBMSZ0R` |
| Secrets Manager secret | `aaranya/razorpay` |
| IAM roles | `aaranya-lambda-api`, `aaranya-lambda-thumbnail` |

## Before you delete anything

The Cognito user pool holds your existing **customer accounts**. Supabase Auth starts
empty, so customers who signed up under the old system will need to register again.
If that matters, export the pool first:

```bash
aws cognito-idp list-users --region ap-south-1 --user-pool-id ap-south-1_RycmYFmKc > cognito-users-backup.json
```

Product data was already copied into Supabase, so DynamoDB holds nothing you need.

## Teardown, in order

Run these top to bottom. API Gateway and Lambda go first, IAM last.

```bash
REGION=ap-south-1

aws apigatewayv2 delete-api --region $REGION --api-id 52e8sjfcp0

for fn in aaranya-products aaranya-categories aaranya-cart aaranya-orders aaranya-payments \
          aaranya-reviews aaranya-search aaranya-user aaranya-wishlist aaranya-contact; do
  aws lambda delete-function --region $REGION --function-name $fn
done

# CloudFront must go before its Origin Access Control
aws cloudfront delete-distribution --id E3H9KDMVRTOY29 \
  --if-match "$(aws cloudfront get-distribution --id E3H9KDMVRTOY29 --query ETag --output text)"
aws cloudfront delete-origin-access-control --id E2MH2ADBBMSZ0R \
  --if-match "$(aws cloudfront get-origin-access-control --id E2MH2ADBBMSZ0R --query ETag --output text)"

aws s3 rb s3://aaranya-media-40a233 --force --region $REGION

# The only resource costing money
aws secretsmanager delete-secret --region $REGION --secret-id aaranya/razorpay \
  --force-delete-without-recovery

aws cognito-idp delete-user-pool --region $REGION --user-pool-id ap-south-1_RycmYFmKc

for t in aaranya-products aaranya-categories aaranya-users aaranya-orders aaranya-carts \
         aaranya-wishlists aaranya-reviews aaranya-search-tokens aaranya-contact; do
  aws dynamodb delete-table --region $REGION --table-name $t
done

aws iam detach-role-policy --role-name aaranya-lambda-api \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
aws iam detach-role-policy --role-name aaranya-lambda-thumbnail \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
aws iam delete-role --role-name aaranya-lambda-api
aws iam delete-role --role-name aaranya-lambda-thumbnail
```

CloudFront deletion needs the distribution to be disabled first; if it refuses, disable
it in the console, wait for the change to propagate, then re-run that command.
