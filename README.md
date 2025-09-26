# E-Commerce Frontend Application

A modern, responsive e-commerce frontend application built with Angular 16, featuring product management, authentication, and local image storage capabilities.

## 🚀 Features

### Core Functionality
- **Product Management**: Browse and manage product listings with detailed information
- **Authentication**: Secure user authentication system
- **Local Image Storage**: Advanced image management with local storage capabilities
- **Responsive Design**: Mobile-first, responsive UI design
- **Testing**: Comprehensive test coverage with Jest and Cypress

### Technical Features
- **Angular 16**: Latest Angular framework with modern features
- **TypeScript**: Full TypeScript support for type safety
- **SCSS**: Modern styling with SCSS preprocessing
- **Local Storage**: Client-side image storage and management
- **Image Optimization**: Automatic image fallback and placeholder system
- **Error Handling**: Robust error handling and logging

## 🛠️ Technology Stack

### Frontend Framework
- **Angular 16.1.0**: Modern web application framework
- **TypeScript 5.1.3**: Type-safe JavaScript superset
- **RxJS 7.8.0**: Reactive programming library
- **Zone.js 0.13.0**: Change detection library

### Styling
- **SCSS**: CSS preprocessor for enhanced styling
- **Responsive Design**: Mobile-first approach

### Testing Framework
- **Jest 30.1.3**: Unit testing framework
- **Cypress 15.3.0**: End-to-end and component testing
- **Testing Library**: Angular and DOM testing utilities

### Development Tools
- **Angular CLI 16.1.8**: Command line interface
- **Angular DevKit**: Build and development tools
- **ts-jest 29.4.4**: TypeScript preprocessor for Jest

## 📁 Project Structure

```
src/
├── app/
│   ├── core/                    # Core functionality
│   │   ├── interceptors/       # HTTP interceptors
│   │   ├── models/             # Data models
│   │   └── services/           # Core services
│   │       ├── app-state.service.ts      # Application state management
│   │       ├── auth.service.ts            # Authentication service
│   │       ├── image-manager.service.ts   # Image management service
│   │       ├── image-storage.service.ts   # Local image storage service
│   │       ├── product.service.ts         # Product data service
│   │       └── token.service.ts           # Token management service
│   ├── features/               # Feature modules
│   │   ├── auth/              # Authentication components
│   │   └── products/          # Product-related components
│   │       └── product-list/  # Product listing component
│   ├── app-routing.module.ts   # Application routing
│   ├── app.component.*         # Root application component
│   └── app.module.ts           # Application module
├── assets/                     # Static assets
└── main.ts                     # Application bootstrap
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm (v7 or higher)
- Angular CLI (optional, for development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecom-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:4200`

4. **Build for production**
   ```bash
   npm run build
   ```

## 🧪 Testing

The project includes comprehensive testing setup with both unit tests and end-to-end tests.

### Unit Tests (Jest)

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests for CI/CD
npm run test:ci
```

### End-to-End Tests (Cypress)

```bash
# Open Cypress Test Runner
npm run cypress:open

# Run E2E tests in headless mode
npm run cypress:e2e

# Run component tests
npm run cypress:component

# Run all Cypress tests (E2E + Component)
npm run cypress:ci
```

### All Tests

```bash
# Run all tests (unit + E2E + component)
npm run test:all
```

## 🎯 Key Services

### ImageManagerService
Manages product images with local storage fallback:
- `getProductImageUrl()`: Get optimized image URL
- `getLocalImageId()`: Retrieve local image mapping
- `storeImageMapping()`: Store image mappings
- `cleanupOrphanedImages()`: Clean up unused images

### ImageStorageService
Handles local image storage:
- `saveImage()`: Save images to local storage
- `getImage()`: Retrieve images from local storage
- `getStoredImages()`: Get all stored images
- `deleteImage()`: Remove specific images
- `clearAllImages()`: Clear all stored images

### ProductService
Manages product data operations

### AuthService
Handles user authentication and authorization

### AppStateService
Manages application state and user session

## 🔧 Configuration

### Cypress Configuration
- **Base URL**: `http://localhost:4203`
- **Viewport**: 1280x720
- **Default Timeout**: 10 seconds
- **Retries**: 2 attempts in run mode

### Jest Configuration
- **Preset**: `jest-preset-angular`
- **Setup File**: `setup-jest.ts`
- **Coverage**: Available with `npm run test:coverage`

## 🎨 Styling

The application uses SCSS for styling with:
- Component-specific styles
- Global styles in `src/styles.scss`
- Responsive design patterns
- Modern CSS features

## 🔒 Authentication

The application includes a complete authentication system:
- User login/logout functionality
- Token-based authentication
- Route guards for protected content
- Authentication state management

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Flexible grid layouts
- Optimized images for different screen sizes
- Touch-friendly interface elements

## 🧪 Test Coverage

The project maintains high test coverage with:
- **Unit Tests**: Service and component testing with Jest
- **Component Tests**: Angular component testing with Cypress
- **E2E Tests**: End-to-end user journey testing
- **Integration Tests**: Service integration testing

## 🚀 Deployment

### Development Server
```bash
npm start
```

### Production Build
```bash
npm run build
```

### Test All
```bash
npm run test:all
```

## 📋 Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run cypress:open` | Open Cypress Test Runner |
| `npm run cypress:run` | Run Cypress tests |
| `npm run test:all` | Run all tests |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the test files for examples
- Check the troubleshooting section below

## 🔧 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process on port 4200
   npx kill-port 4200
   # Or use a different port
   ng serve --port 4201
   ```

2. **Node Modules Issues**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Test Failures**
   ```bash
   # Clear Jest cache
   npm test -- --clearCache
   # Run tests with verbose output
   npm test -- --verbose
   ```

4. **Cypress Issues**
   ```bash
   # Clear Cypress cache
   npx cypress cache clear
   # Reinstall Cypress
   npm install cypress
   ```

---

**Happy coding! 🎉**
