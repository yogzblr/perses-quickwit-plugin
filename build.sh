#!/bin/bash

set -e

echo "=========================================="
echo "Quickwit Perses Plugin Build Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[i]${NC} $1"
}

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

print_info "Starting build process..."
echo ""

# Step 1: Install dependencies
print_info "Step 1/5: Installing npm dependencies..."
npm install
print_status "Dependencies installed"
echo ""

# Step 2: Type check
print_info "Step 2/5: Running TypeScript type check..."
npm run type-check
print_status "Type check passed"
echo ""

# Step 3: Build plugin
print_info "Step 3/5: Building plugin..."
npm run build
print_status "Plugin built successfully"
echo ""

# Step 4: Build Docker image
print_info "Step 4/5: Building Docker image..."
docker build -f Dockerfile.custom-perses -t perses-with-quickwit:latest .
print_status "Docker image built successfully"
echo ""

# Step 5: Show next steps
print_info "Step 5/5: Build complete!"
echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo ""
echo "1. Create a Perses configuration file (perses-config.yaml):"
echo "   See README.md for example configuration"
echo ""
echo "2. Start the stack with Docker Compose:"
echo "   ${GREEN}docker-compose up -d${NC}"
echo ""
echo "3. Access Perses UI:"
echo "   http://localhost:8080"
echo ""
echo "4. Configure Quickwit datasource in Perses:"
echo "   - Go to Configuration > Datasources"
echo "   - Add new datasource"
echo "   - Select 'QuickwitDatasource'"
echo "   - Choose 'Server (Proxy)' mode"
echo "   - Set URL to: http://quickwit:7280"
echo ""
echo "=========================================="
echo "Build Successful! 🎉"
echo "=========================================="
