import * as path from "path";
import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigwv2Integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as apigwv2Authorizers from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";


export class VinylStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

const region = cdk.Stack.of(this).region;

// storage

const imagesBucket = new s3.Bucket(this, "ImagesBucket", {
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  encryption: s3.BucketEncryption.S3_MANAGED,
  cors: [
    {
      allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT, s3.HttpMethods.HEAD],
      allowedOrigins: ["*"],
      allowedHeaders: ["*"],
      exposedHeaders: ["ETag"],
    },
  ],
});

const table = new dynamodb.Table(this, "VinylCollectionTable", {
  partitionKey: { name: "PK", type: dynamodb.AttributeType.STRING },
  sortKey: { name: "SK", type: dynamodb.AttributeType.STRING },
  billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
  removalPolicy: cdk.RemovalPolicy.DESTROY
});

// auth
  const userPool = new cognito.UserPool(this, "UserPool", {
    selfSignUpEnabled: false, // "set of users" - admin creates users
    signInAliases: { email: true },
    passwordPolicy: {
      minLength: 8,
      requireDigits: true,
      requireLowercase: true,
      requireUppercase: true,
      requireSymbols: false
     }
    });
    const userPoolClient = new cognito.UserPoolClient(this, "UserPoolClient", {
      userPool,
      authFlows: { userPassword: true, userSrp: true },
      generateSecret: false
    });

  // backend lambda
  const apiFn = new lambda.Function(this, "ApiFunction", {
    runtime: lambda.Runtime.PYTHON_3_12,
    handler: "app.handler",
    code: lambda.Code.fromAsset(path.join(__dirname, "../../backend/scan_service")),
    memorySize: 512,
    timeout: cdk.Duration.seconds(15),
    environment: {
      TABLE_NAME: table.tableName,
      BUCKET_NAME: imagesBucket.bucketName,
      REGION: region
    }
  });

  table.grantReadWriteData(apiFn);
  imagesBucket.grantReadWrite(apiFn);

  // http api insert here 