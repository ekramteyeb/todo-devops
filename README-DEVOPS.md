# Todo App — Docker, Kubernetes and GitHub Actions

This version keeps the existing React/Vite frontend and Express/MongoDB backend. It adds a test-friendly backend startup, Docker health checks, Kubernetes manifests, and an introductory GitHub Actions CI workflow.

## 1. Run the application with Docker Compose

From the project root:

```bash
docker compose up --build -d
docker compose ps
```

Open the frontend at <http://localhost:3000>.

Check the backend health endpoint:

```bash
curl http://localhost:5000/health
```

Expected response:

```json
{"status":"OK"}
```

Check the Todo API:

```bash
curl http://localhost:5000/api/todos
```

View logs:

```bash
docker compose logs -f backend
```

Stop the containers but keep MongoDB data:

```bash
docker compose down
```

Delete the containers and the MongoDB volume (this permanently deletes stored Todo data):

```bash
docker compose down -v
```

The browser-facing frontend uses `http://localhost:5000` for the API. Inside the Docker network, the backend uses `mongodb://mongo:27017/tododb` to reach MongoDB.

## 2. Run tests and frontend checks locally

The backend health test does not need MongoDB:

```bash
cd backend
npm ci
npm test
cd ../frontend
npm ci
npm run lint
npm run build
cd ..
```

## 3. Kubernetes with Minikube

The Kubernetes frontend is built with a browser-reachable backend URL. First start Minikube:

```bash
minikube start
```

Build both images directly into Minikube's image store. The backend NodePort below is `30050`:

```bash
minikube image build -t todo-backend:local ./backend
minikube image build -t todo-frontend:local --build-arg VITE_API_URL="http://$(minikube ip):30050" ./frontend
```

Apply the manifests:

```bash
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```

Wait for the deployments:

```bash
kubectl get pods
kubectl get services
kubectl rollout status deployment/mongo
kubectl rollout status deployment/todo-backend
kubectl rollout status deployment/todo-frontend
```

Open the app:

```bash
minikube service todo-frontend
```

The frontend image has the backend URL embedded at build time. If the Minikube IP changes, rebuild the frontend image with the new IP and restart the frontend deployment:

```bash
minikube image build -t todo-frontend:local --build-arg VITE_API_URL="http://$(minikube ip):30050" ./frontend
kubectl rollout restart deployment/todo-frontend
```

Remove the Kubernetes resources:

```bash
kubectl delete -f k8s/frontend.yaml
kubectl delete -f k8s/backend.yaml
kubectl delete -f k8s/mongo.yaml
```

## 4. GitHub Actions

The workflow at `.github/workflows/ci.yml` runs when code is pushed to `main` or a pull request targets `main`. It:

1. Installs backend dependencies and runs backend tests.
2. Installs frontend dependencies, runs ESLint, and builds the Vite app.
3. Builds both Docker images after the tests and frontend checks pass.

This workflow validates builds; it does not yet push images to a registry or deploy to your local Minikube cluster. A GitHub-hosted runner cannot directly reach Minikube running on your Mac. Registry publishing and deployment can be added as the next workshop step.
