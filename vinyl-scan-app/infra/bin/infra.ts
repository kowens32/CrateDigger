#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { VinylStack } from "../lib/vinyl-stack";

const app = new cdk.App();

new VinylStack(app, "VinylScanStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  }
});
