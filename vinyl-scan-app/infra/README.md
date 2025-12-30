# Vinyl Scan App (AWS + CDK + React + Python Lambda)

Phone-friendly web app:
- Scan a record barcode to add to your collection (album, artist, tracks)
- Scan a barcode in-store to check if you already own it
- Users authenticated via Cognito
- Images optionally uploaded to S3 (presigned URL ready)

## Prereqs
- Node 18+
- AWS CLI configured
- AWS CDK v2 installed: `npm i -g aws-cdk`

## 1) Deploy infra
```bash
cd infra
npm i
cdk bootstrap
cdk deploy
