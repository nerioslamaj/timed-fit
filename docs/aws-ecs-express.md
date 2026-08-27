# Amazon ECS Express Mode (GraphQL server)

AWS App Runner is not available for new services. The GraphQL server deploys with **Amazon ECS Express Mode**: one API/action call provisions a Fargate service, Application Load Balancer, HTTPS, autoscaling, and networking in your account.

There is no Terraform/CDK in this repo. Create the one-time IAM/ECR pieces below, then the Release workflow builds the image and deploys.

## One-time AWS setup

1. **ECR repository** — image name matches GitHub variable `ECR_REPOSITORY` (e.g. `timed-fit/graphql-server`).
2. **GitHub OIDC IAM role** — secret `AWS_OIDC_ROLE_ARN`. Allow ECR push plus Express Mode APIs (`ecs:CreateExpressGatewayService`, `ecs:UpdateExpressGatewayService`, `ecs:DescribeExpressGatewayService`, `iam:PassRole`, etc.). See [aws-actions/amazon-ecs-deploy-express-service](https://github.com/aws-actions/amazon-ecs-deploy-express-service).
3. **Task execution role** — `ECS_EXECUTION_ROLE_ARN`. Lets Fargate pull from ECR and write logs (`AmazonECSTaskExecutionRolePolicy`).
4. **Express infrastructure role** — `ECS_INFRASTRUCTURE_ROLE_ARN`. Attach `AmazonECSInfrastructureRoleforExpressGatewayServices` so ECS can create the ALB and related resources.
5. **Cluster** — `ECS_CLUSTER` (Express Mode can create a default cluster if you use the default name).
6. **Service names** — `ECS_EXPRESS_SERVICE_STAGING` and `ECS_EXPRESS_SERVICE_PRODUCTION`. The GitHub Action creates the service on first deploy and updates it thereafter.

## Container contract

| Setting | Value |
|---------|--------|
| Port | `4000` |
| Health check | `GET /health` → `200` (`ok`) |
| GraphQL | `POST /graphql` |
| Runtime env | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `PORT=4000`. Optional: `APP_ENV`, `LOG_LEVEL`, OTEL/Grafana Cloud vars |

Set service environment on the Express service (console/CLI), not in the Docker image.

## GitHub variables / secrets

**Secrets:** `AWS_OIDC_ROLE_ARN`, plus Supabase and (later) `EXPO_TOKEN` / `CHANGESETS_TOKEN`.

**Variables:** `AWS_REGION`, `ECR_REPOSITORY`, `ECS_CLUSTER`, `ECS_EXECUTION_ROLE_ARN`, `ECS_INFRASTRUCTURE_ROLE_ARN`, `ECS_EXPRESS_SERVICE_STAGING`, `ECS_EXPRESS_SERVICE_PRODUCTION`, GraphQL URIs for mobile/admin (`…/graphql`), admin S3/CloudFront IDs.

Client GraphQL URIs should be the Express Mode HTTPS URL with `/graphql` (e.g. `https://xxxx.ecs.eu-central-1.on.aws/graphql`).

## First deploy

Run **Release** on `develop` with GraphQL checked. The action waits until the service is stable and prints the public URL. Point mobile/admin staging vars at that URL, then deploy those clients.
