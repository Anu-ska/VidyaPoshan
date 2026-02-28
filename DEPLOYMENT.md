# AP Food Distribution System - Deployment Guide

## Production Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Vercel (CDN/Frontend)                   │
│                          ap-food.gov.in                         │
│              (Next.js Web Dashboard, Static Assets)             │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API Gateway                              │
│              (Optional - CloudFront/ALB)                        │
│                 Rate Limiting, Caching                          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AWS ECS/Lambda Cluster                       │
│                   FastAPI Backend Services                      │
│              (Multiple instances for high availability)         │
└────────────────────────┬────────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
    ┌────────────────────────────────────────┐
    │  AWS RDS PostgreSQL (Multi-AZ)         │
    │  - Automated backups                   │
    │  - Read replicas for scaling           │
    │  - Enhanced monitoring                 │
    └────────────────────────────────────────┘
    
    ┌────────────────────────────────────────┐
    │  AWS S3 + CloudFront                   │
    │  - Photo storage                       │
    │  - File distribution                   │
    │  - Backup storage                      │
    └────────────────────────────────────────┘

    ┌────────────────────────────────────────┐
    │  AWS CloudWatch Monitoring             │
    │  - Logs aggregation                    │
    │  - Performance metrics                 │
    │  - Alerts and notifications            │
    └────────────────────────────────────────┘
```

## Phase 1: Backend Infrastructure Setup

### 1.1 AWS RDS PostgreSQL

```bash
# Create RDS Instance via AWS Console or CLI
aws rds create-db-instance \
  --db-instance-identifier ap-food-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username apfood_admin \
  --master-user-password '<strong-password>' \
  --allocated-storage 100 \
  --backup-retention-period 30 \
  --multi-az \
  --publicly-accessible false \
  --storage-encrypted \
  --region ap-south-1

# Get endpoint
aws rds describe-db-instances \
  --db-instance-identifier ap-food-db \
  --query 'DBInstances[0].Endpoint.Address' \
  --region ap-south-1
```

### 1.2 Initialize Database

```bash
# Connect to RDS instance
psql -h <rds-endpoint> -U apfood_admin -d ap_food_distribution -f scripts/init-db.sql

# Verify schema
psql -h <rds-endpoint> -U apfood_admin -d ap_food_distribution -c "\dt"
```

### 1.3 S3 Bucket for Photos

```bash
# Create S3 bucket
aws s3api create-bucket \
  --bucket ap-food-distribution \
  --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1

# Block public access
aws s3api put-public-access-block \
  --bucket ap-food-distribution \
  --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket ap-food-distribution \
  --versioning-configuration Status=Enabled

# Set lifecycle policy (90 day retention)
aws s3api put-bucket-lifecycle-configuration \
  --bucket ap-food-distribution \
  --lifecycle-configuration file://s3-lifecycle.json
```

### 1.4 Create IAM User for Application

```bash
# Create user
aws iam create-user --user-name ap-food-app

# Attach S3 policy
aws iam put-user-policy \
  --user-name ap-food-app \
  --policy-name ap-food-s3-access \
  --policy-document file://s3-policy.json

# Create access keys
aws iam create-access-key --user-name ap-food-app
```

## Phase 2: Backend Deployment (AWS ECS)

### 2.1 Build Docker Image

```bash
# Build image
cd backend
docker build -t ap-food-backend:latest .

# Tag for ECR
docker tag ap-food-backend:latest <account-id>.dkr.ecr.ap-south-1.amazonaws.com/ap-food-backend:latest

# Push to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.ap-south-1.amazonaws.com
docker push <account-id>.dkr.ecr.ap-south-1.amazonaws.com/ap-food-backend:latest
```

### 2.2 Create ECS Cluster

```bash
# Create cluster
aws ecs create-cluster --cluster-name ap-food-cluster --region ap-south-1

# Register task definition (use task-definition.json)
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json \
  --region ap-south-1
```

### 2.3 Create ECS Service

```bash
# Create service
aws ecs create-service \
  --cluster ap-food-cluster \
  --service-name ap-food-service \
  --task-definition ap-food-backend \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=DISABLED}" \
  --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=ap-food-backend,containerPort=8000 \
  --region ap-south-1
```

## Phase 3: Frontend Deployment (Vercel)

### 3.1 Configure Vercel Project

```bash
# Connect GitHub repository
# https://vercel.com/new

# Set environment variables in Vercel Dashboard:
# NEXT_PUBLIC_API_URL=https://api.apfood.gov.in/api
# NEXT_PUBLIC_APP_NAME=AP Food Distribution
```

### 3.2 Deploy

```bash
# Automatic deployment on push to main branch
git push origin main
```

## Phase 4: Custom Domain & SSL

### 4.1 Configure Domain

```bash
# Point domain to AWS services
# 1. Create Route53 hosted zone
aws route53 create-hosted-zone \
  --name apfood.gov.in \
  --caller-reference $(date +%s)

# 2. Create API subdomain (CNAME to ALB)
aws route53 change-resource-record-sets \
  --hosted-zone-id Z... \
  --change-batch file://dns-changes.json

# 3. Create web subdomain (CNAME to Vercel)
# Done in Vercel dashboard
```

### 4.2 SSL Certificate

```bash
# Use AWS ACM for backend APIs
aws acm request-certificate \
  --domain-name api.apfood.gov.in \
  --validation-method DNS \
  --region ap-south-1

# Vercel automatically handles SSL for frontend
```

## Phase 5: Monitoring & Logging

### 5.1 CloudWatch Logs

```bash
# Create log group for backend
aws logs create-log-group --log-group-name /ecs/ap-food-backend

# Create metric alarms
aws cloudwatch put-metric-alarm \
  --alarm-name ap-food-high-cpu \
  --alarm-description "Alert when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### 5.2 Application Performance Monitoring

```bash
# Enable X-Ray tracing in FastAPI
# Add to backend/main.py
from aws_xray_sdk.core import xray_recorder
from aws_xray_sdk.core import patch_all

patch_all()
```

## Phase 6: Backup & Disaster Recovery

### 6.1 Database Backups

```bash
# RDS Automated backups (configured during creation)
# - Retention: 30 days
# - Backup window: 03:00 UTC

# Manual backup
aws rds create-db-snapshot \
  --db-instance-identifier ap-food-db \
  --db-snapshot-identifier ap-food-backup-$(date +%Y%m%d)
```

### 6.2 S3 Cross-Region Replication

```bash
# Enable replication to backup bucket
aws s3api put-bucket-replication \
  --bucket ap-food-distribution \
  --replication-configuration file://replication-config.json
```

## Phase 7: Security Hardening

### 7.1 VPC & Network Security

```bash
# Create VPC for private RDS
aws ec2 create-vpc --cidr-block 10.0.0.0/16

# Create security groups
aws ec2 create-security-group \
  --group-name ap-food-backend-sg \
  --description "Backend security group" \
  --vpc-id vpc-xxx

# Allow inbound from ALB only
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxx \
  --protocol tcp \
  --port 8000 \
  --source-group sg-alb
```

### 7.2 Secrets Management

```bash
# Store sensitive data in AWS Secrets Manager
aws secretsmanager create-secret \
  --name ap-food/db-password \
  --secret-string '<password>'

aws secretsmanager create-secret \
  --name ap-food/jwt-secret \
  --secret-string '<jwt-secret-key>'
```

### 7.3 DDoS Protection

```bash
# Enable AWS Shield Standard (automatic)
# Upgrade to AWS Shield Advanced for enhanced protection

aws shield subscribe --subscription
```

## Phase 8: Performance Optimization

### 8.1 CDN Configuration

```bash
# CloudFront distribution for API responses
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### 8.2 Database Performance

```bash
# Enable query performance insights
aws rds modify-db-instance \
  --db-instance-identifier ap-food-db \
  --enable-performance-insights

# Create read replica for scaling
aws rds create-db-instance-read-replica \
  --db-instance-identifier ap-food-db-read \
  --source-db-instance-identifier ap-food-db
```

## Deployment Checklist

- [ ] RDS PostgreSQL provisioned and initialized
- [ ] S3 bucket created with lifecycle policies
- [ ] IAM user and access keys created
- [ ] ECR repository created
- [ ] Docker image built and pushed
- [ ] ECS cluster and service created
- [ ] Load balancer configured
- [ ] Vercel project connected and deployed
- [ ] Domain registered and DNS configured
- [ ] SSL certificates installed
- [ ] CloudWatch monitoring enabled
- [ ] Backup strategy implemented
- [ ] VPC and security groups configured
- [ ] Secrets stored securely
- [ ] DDoS protection enabled
- [ ] Performance testing completed
- [ ] Security audit passed
- [ ] Team trained on operations
- [ ] Runbooks and documentation completed

## Environment Variables - Production

```env
# Database
DATABASE_URL=postgresql://apfood_admin:password@ap-food-db.123456.ap-south-1.rds.amazonaws.com:5432/ap_food_distribution

# JWT
SECRET_KEY=<generate-random-strong-key>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480

# AWS
AWS_ACCESS_KEY_ID=<from-iam-user>
AWS_SECRET_ACCESS_KEY=<from-iam-user>
AWS_S3_BUCKET=ap-food-distribution
AWS_REGION=ap-south-1

# CORS
CORS_ORIGINS=https://apfood.gov.in,https://www.apfood.gov.in

# App
DEBUG=False
APP_NAME=AP Food Distribution System
```

## Post-Deployment Tasks

1. **Smoke Testing**
   ```bash
   # Test API health
   curl https://api.apfood.gov.in/health
   
   # Test authentication
   curl -X POST https://api.apfood.gov.in/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@apfood.gov.in","password":"admin123"}'
   ```

2. **Load Testing**
   ```bash
   # Use Apache JMeter or k6
   k6 run load-test.js
   ```

3. **Security Testing**
   ```bash
   # OWASP ZAP scan
   zaproxy -cmd -quickurl https://api.apfood.gov.in
   ```

4. **User Acceptance Testing (UAT)**
   - Test all features with real users
   - Validate mobile app functionality
   - Test with different network conditions

## Ongoing Operations

### Weekly
- Review CloudWatch logs for errors
- Check database performance metrics
- Monitor disk space usage

### Monthly
- Review cost optimization opportunities
- Update security patches
- Backup verification testing
- Performance baseline review

### Quarterly
- Disaster recovery drills
- Security audit
- Capacity planning review
- Cost analysis and optimization

## Support & Troubleshooting

For deployment issues, refer to:
- Backend logs: CloudWatch Logs
- Frontend logs: Vercel Dashboard
- Database logs: RDS Enhanced Monitoring
- Application logs: /var/log/containers (ECS)

## Next Steps

1. Complete infrastructure setup
2. Deploy backend to production
3. Configure custom domain
4. Launch beta testing program
5. Monitor and optimize
6. Full production launch
