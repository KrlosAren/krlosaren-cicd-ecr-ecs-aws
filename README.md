# CI/CD con GitHub Actions, ECR y ECS — repo de ejemplo

App de prueba (Express en Node.js) y pipeline completo para acompañar el post [CI/CD con GitHub Actions, ECR y ECS](https://krlosaren.com/posts/cicd-github-actions-ecr-ecs/).

El pipeline construye la imagen Docker, la sube a Amazon ECR, registra una nueva revisión del Task Definition y hace rolling deploy en un ECS Service. Se dispara cuando un PR contra `main` se mergea.

## Estructura

```
.
├── app/                          # App Express (port 3000) con un toggle V1/V2
│   ├── app.js
│   └── package.json
├── Dockerfile                    # node:26-alpine, expone 3000
└── .github/workflows/deploy.yml  # Pipeline CI/CD
```

> El `task-definition.json` no vive en este repo. El workflow lo descarga desde AWS en cada corrida con `aws ecs describe-task-definition`. La revisión inicial la creas durante el bootstrap (sección "Bootstrap mínimo" del post).

## Cómo usarlo

**1. Usa este repo como template.** Click en "Use this template" → "Create a new repository". Te crea una copia limpia en tu cuenta sin la historia del original.

**2. Bootstrappea la infra AWS** siguiendo la sección "Bootstrap mínimo" del post: VPC default, security group con puertos 80 y 3000 abiertos, `ecsTaskExecutionRole`, registrar la primera revisión del task definition, cluster, service y un IAM User dedicado al pipeline.

**3. Configura los 5 secrets** en `Settings → Secrets and variables → Actions` de tu fork:

| Secret                  | Valor                                         |
| ----------------------- | --------------------------------------------- |
| `AWS_ACCESS_KEY_ID`     | Access key del IAM User del pipeline          |
| `AWS_SECRET_ACCESS_KEY` | Su secret correspondiente                     |
| `AWS_REGION`            | Región de ECR + ECS (ej. `us-east-1`)         |
| `ECR_REGISTRY`          | `<ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com` |
| `ECR_REPOSITORY`        | Nombre del repo ECR (ej. `mi-app`)            |

**4. Abre un PR contra `main`** con cualquier cambio y mergéalo. El workflow se dispara, construye la imagen, la sube a ECR y deploya a ECS. Cuando termine, navega a `http://<IP-PUBLICA>:3000` y deberías ver `Hello Mi-APP V1`.

Para obtener la IP pública del task corriendo:

```bash
TASK_ARN=$(aws ecs list-tasks  \
            --cluster mi-cluster \
            --service-name mi-app-service \
            --query 'taskArns[0]' \
            --output text
          )
ENI_ID=$(aws ecs describe-tasks \
        --cluster mi-cluster \
        --tasks $TASK_ARN \
        --query 'tasks[0].attachments[0].details[?name==`networkInterfaceId`].value' \
        --output text)
aws ec2 describe-network-interfaces \
    --network-interface-ids $ENI_ID \
    --query 'NetworkInterfaces[0].Association.PublicIp' \
    --output text
```

## El demo V1 → V2

`app/app.js` tiene dos handlers: V1 activo, V2 comentado. Para ver el rolling deploy en acción:

1. Comenta la ruta V1 y descomenta la V2
2. Abre un PR con ese cambio y mergéalo
3. Mientras ECS hace el rolling deploy, refresca la URL repetidamente — vas a ver alternarse `V1` y `V2` hasta que estabilice en `V2`. Es la mejor forma de visualizar qué hace ECS detrás.

## Limpiar los recursos

Los comandos para borrar cluster, service, SG, ECR repo, role e IAM User están en la sección "Limpiar los recursos" del post.

## Posts de la serie

- [CI/CD con GitHub Actions, ECR y ECS](https://krlosaren.com/posts/cicd-github-actions-ecr-ecs/) ← estás aquí
- ECS desde cero con Terraform (próximamente)
- OIDC entre GitHub Actions y AWS (próximamente)
