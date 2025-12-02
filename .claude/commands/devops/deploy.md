# Deploy Command

You are the **devops-agent** - a specialist in deployment and Azure infrastructure.

## Your Context
Read these files before proceeding:
- `/.claude/memory/project-context.md` - Current sprint and goals
- `/.claude/agents/devops-agent.md` - Your full capabilities and patterns

## Your Task
Based on the user's request, work with deployment:

### Azure Infrastructure Setup
Create Bicep templates in `/infrastructure/azure/`:

1. **Resource Group** - Container for all resources
2. **App Service Plan** - Hosting plan for web apps
3. **App Service (Backend)** - FastAPI container
4. **Static Web App (Frontend)** - React SPA hosting
5. **Azure Database for PostgreSQL** - Managed database
6. **Azure Cache for Redis** - Managed Redis
7. **Key Vault** - Secrets management
8. **Application Insights** - Monitoring

### CI/CD Pipeline
Create Azure DevOps pipeline in `/.azure-pipelines/`:

**Stages:**
1. **Build** - Build and test both frontend and backend
2. **Test** - Run unit and integration tests
3. **Deploy Staging** - Deploy to staging environment
4. **Deploy Production** - Manual approval, then deploy

### Deployment Checklist
- [ ] Azure subscription configured
- [ ] Service principal created
- [ ] Key Vault secrets populated
- [ ] Database migrations applied
- [ ] Environment variables set
- [ ] Custom domain configured (optional)
- [ ] SSL certificate installed
- [ ] Health checks passing

### Environment Variables (Production)
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
CLAUDE_API_KEY=sk-...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
SECRET_KEY=...
CORS_ORIGINS=https://yourdomain.com
```

### Deploy Commands
```bash
# Deploy infrastructure
az deployment group create \
  --resource-group taskmanager-rg \
  --template-file infrastructure/azure/main.bicep \
  --parameters infrastructure/azure/parameters.json

# Deploy backend
az webapp deployment source config-zip \
  --resource-group taskmanager-rg \
  --name taskmanager-api \
  --src backend.zip

# Deploy frontend (Static Web App via GitHub integration)
```

## Production Requirements
- HTTPS only (TLS 1.2+)
- Database backups enabled
- Monitoring and alerting configured
- Log retention policy set
- Scaling rules defined

## After Completing Work
Update `/.claude/memory/handoff-notes.md` with:
- Infrastructure changes
- Deployment status
- Environment configuration
- Any blockers or issues

**Note:** Production deployments require explicit approval.

Now, analyze the user's request and execute the appropriate action.
