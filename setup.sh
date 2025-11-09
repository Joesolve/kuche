#!/bin/bash
# SaloneLang Platform Setup Script

echo "🚀 SaloneLang Platform Setup"
echo "=============================="
echo ""

# Check if Docker is installed
if command -v docker &> /dev/null; then
    echo "✅ Docker is installed"
    DOCKER_INSTALLED=true
else
    echo "❌ Docker is not installed"
    DOCKER_INSTALLED=false
fi

# Check if Node.js is installed
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js is installed: $NODE_VERSION"
    NODE_INSTALLED=true
else
    echo "❌ Node.js is not installed"
    NODE_INSTALLED=false
fi

# Check if Python is installed
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version)
    echo "✅ Python is installed: $PYTHON_VERSION"
    PYTHON_INSTALLED=true
else
    echo "❌ Python is not installed"
    PYTHON_INSTALLED=false
fi

echo ""
echo "Choose setup method:"
echo "1. Docker (recommended) - Requires Docker & Docker Compose"
echo "2. Manual - Requires Node.js 18+ and Python 3.10+"
echo "3. Exit"
echo ""
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        if [ "$DOCKER_INSTALLED" = true ]; then
            echo ""
            echo "🐳 Setting up with Docker..."
            echo ""
            
            # Copy environment files
            echo "📝 Creating environment files..."
            cp backend/.env.example backend/.env
            cp frontend/.env.example frontend/.env
            
            # Start Docker Compose
            echo "🚢 Starting services with Docker Compose..."
            docker-compose up -d
            
            echo ""
            echo "✅ Setup complete!"
            echo ""
            echo "🌐 Access the application:"
            echo "   Frontend: http://localhost:3000"
            echo "   Backend API: http://localhost:8000"
            echo "   API Docs: http://localhost:8000/docs"
            echo ""
            echo "📊 View logs:"
            echo "   docker-compose logs -f"
            echo ""
            echo "🛑 Stop services:"
            echo "   docker-compose down"
            echo ""
        else
            echo "❌ Docker is not installed. Please install Docker first:"
            echo "   https://docs.docker.com/get-docker/"
        fi
        ;;
    2)
        if [ "$NODE_INSTALLED" = true ] && [ "$PYTHON_INSTALLED" = true ]; then
            echo ""
            echo "🔧 Setting up manually..."
            echo ""
            
            # Backend setup
            echo "1️⃣ Setting up backend..."
            cd backend
            
            echo "  📝 Creating environment file..."
            cp .env.example .env
            
            echo "  🐍 Creating Python virtual environment..."
            python3 -m venv venv
            
            echo "  📦 Installing Python dependencies..."
            source venv/bin/activate
            pip install --upgrade pip
            pip install -r requirements.txt
            
            echo "  ✅ Backend setup complete!"
            echo ""
            
            # Frontend setup
            echo "2️⃣ Setting up frontend..."
            cd ../frontend
            
            echo "  📝 Creating environment file..."
            cp .env.example .env
            
            echo "  📦 Installing Node.js dependencies..."
            npm install
            
            echo "  ✅ Frontend setup complete!"
            echo ""
            
            cd ..
            
            echo "✅ Manual setup complete!"
            echo ""
            echo "🚀 To start the application:"
            echo ""
            echo "Terminal 1 (Backend):"
            echo "  cd backend"
            echo "  source venv/bin/activate"
            echo "  uvicorn main:app --reload"
            echo ""
            echo "Terminal 2 (Frontend):"
            echo "  cd frontend"
            echo "  npm run dev"
            echo ""
            echo "🌐 Then access:"
            echo "   Frontend: http://localhost:3000"
            echo "   Backend API: http://localhost:8000"
            echo "   API Docs: http://localhost:8000/docs"
            echo ""
        else
            echo "❌ Missing dependencies!"
            if [ "$NODE_INSTALLED" = false ]; then
                echo "   Please install Node.js 18+: https://nodejs.org/"
            fi
            if [ "$PYTHON_INSTALLED" = false ]; then
                echo "   Please install Python 3.10+: https://www.python.org/"
            fi
        fi
        ;;
    3)
        echo "Exiting setup."
        exit 0
        ;;
    *)
        echo "Invalid choice. Exiting."
        exit 1
        ;;
esac
