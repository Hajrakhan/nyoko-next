# Nyoko Frontend - Comprehensive Code Documentation

## Overview

Nyoko is a photography platform built with Next.js that connects photographers and clients in Qatar. The application allows users to book photographers, browse portfolios, post photos on maps, and manage photography services.

**Technology Stack:**
- Next.js 15.2.1 (React 19)
- TypeScript
- Tailwind CSS
- Material-UI (MUI)
- NextAuth.js for authentication
- Google Maps API
- SWR for data fetching

## Project Structure

```
frontend-next/
├── public/                     # Static assets
├── src/
│   ├── app/                   # Next.js App Router pages
│   ├── lib/                   # Core application logic
│   └── types/                 # TypeScript type definitions
├── Configuration files
└── Documentation files
```

---

## Core Configuration Files

### `package.json`
**Purpose**: Defines project dependencies and scripts
**Key Dependencies**:
- Next.js framework and React 19
- Material-UI for components
- Google Maps API integration
- Authentication with NextAuth
- Form validation and UI libraries

### `next.config.js` & `next.config.ts`
**Purpose**: Next.js configuration for build and runtime settings

### `tsconfig.json`
**Purpose**: TypeScript configuration with strict type checking enabled

### `tailwind.config.js` & `postcss.config.mjs`
**Purpose**: Tailwind CSS configuration for styling system

### `eslint.config.mjs`
**Purpose**: Code quality and formatting rules

---

## Application Pages (`src/app/`)

### Root Files

#### `layout.tsx`
**Purpose**: Root layout component for the entire application
**Features**:
- Sets up Google Fonts (Lato, Inter)
- Includes global CSS and carousel styles
- Configures toast notifications
- Loads Google Maps API and Analytics
- Sets up authentication providers

#### `page.tsx`
**Purpose**: Root page that redirects to `/home`

#### `provider.tsx`
**Purpose**: Session provider wrapper for NextAuth authentication

#### `globals.css`
**Purpose**: Global CSS variables and styling
**Key Variables**:
- Dark theme color scheme
- Card colors, button colors, background colors
- Responsive design variables

### Authentication Pages

#### `auth/google/page.tsx`
**Purpose**: Initiates Google OAuth authentication flow
**Features**: Redirects to Google OAuth with proper configuration

#### `auth/callback/page.tsx`
**Purpose**: Handles OAuth callback and token storage
**Features**: Processes authentication tokens and redirects based on user role

#### `login/page.tsx`
**Purpose**: User login page with email/password authentication

#### `signup/page.tsx`
**Purpose**: User registration page

#### `forgot-password/page.tsx`
**Purpose**: Password reset initiation

#### `reset-password/page.tsx`
**Purpose**: Password reset completion

#### `otp-verification/page.tsx`
**Purpose**: OTP verification for account security

### Main Application Pages

#### `home/page.tsx`
**Purpose**: Main feed page displaying photography content
**Features**:
- Navigation bar (desktop) and bottom bar (mobile)
- Feed container with infinite scroll
- Category-based filtering

#### `dashboard/page.tsx`
**Purpose**: Photographer dashboard for managing business
**Features**:
- Business analytics and statistics
- Booking management
- Portfolio management

#### `user-profile/page.tsx`
**Purpose**: User profile display and management
**Features**:
- Profile information display
- Settings drawer integration
- Photo albums and portfolio

### Booking and Service Pages

#### `book/page.tsx`
**Purpose**: Photography service booking page
**Features**: Package selection and booking flow

#### `create-request/page.tsx`
**Purpose**: Create custom photography requests
**Features**:
- Multi-step form (What, Where, When)
- Location selection with Google Maps
- Date and time picker
- Category selection

#### `get-a-quote/page.tsx`
**Purpose**: Request quotes for photography services
**Features**:
- Contact information collection
- Service type selection
- Quote request submission

#### `get-in-touch/page.tsx`
**Purpose**: Business contact form for inquiries

#### `package/[id]/page.tsx`
**Purpose**: Dynamic package detail pages
**Features**: Package information and booking options

### Content Management Pages

#### `add/page.tsx`
**Purpose**: Main addition screen with three options
**Features**:
- Post photo on map
- Book photoshoot
- Business contact

#### `add-photo/page.tsx`
**Purpose**: Photo upload with location tagging
**Features**:
- Multi-step upload process
- Location selection via Google Maps
- Bulk photo upload (max 5 files)
- Email verification for non-authenticated users

#### `map-view/page.tsx`
**Purpose**: Interactive map view of photos and locations
**Features**:
- Google Maps integration
- Category filtering
- Location-based photo browsing
- Mobile/desktop toggle views

### Content Viewing Pages

#### `view-images/[id]/page.tsx`
**Purpose**: Individual photo viewing with details
**Features**: Full-screen photo display with metadata

#### `view-proposal/page.tsx`
**Purpose**: View photography proposals and bids
**Features**: Proposal details and decision making

#### `location/[slug]/page.tsx`
**Purpose**: Location-specific photography showcase
**Features**: Location-based photo galleries

#### `liked-photos/page.tsx`
**Purpose**: User's liked/bookmarked photos

### Settings Pages

#### `settings/liked-photos/page.tsx`
**Purpose**: Manage liked photos in settings

---

## API Routes (`src/app/api/`)

#### `auth/[...nextauth]/route.tsx`
**Purpose**: NextAuth.js configuration for authentication providers

#### `google-autocomplete/route.tsx`
**Purpose**: Google Places autocomplete API proxy

#### `google-place-details/route.tsx`
**Purpose**: Google Places details API proxy

---

## Component Library (`src/lib/components/`)

### Authentication Components (`auth/`)

#### `login.tsx`
**Purpose**: Login form component
**Features**:
- Email/password authentication
- Form validation
- Error handling
- Google login integration

#### `sign-up.tsx`
**Purpose**: Registration form component
**Features**:
- User registration form
- Validation and error handling

#### `forgot-password.tsx`, `reset-password.tsx`, `otp-verification.tsx`
**Purpose**: Password recovery flow components

### Navigation Components (`navigation/`)

#### `desktop/navbar.tsx`
**Purpose**: Desktop navigation bar
**Features**:
- User authentication state
- Navigation links
- Profile dropdown

#### `mobile/bottombar.tsx`
**Purpose**: Mobile bottom navigation bar
**Features**:
- Tab-based navigation
- Active state indicators

#### `footer.tsx`
**Purpose**: Footer component for pages

### Home and Feed Components (`home/`, `feed/`)

#### `home.tsx`
**Purpose**: Home page layout and category filtering
**Features**:
- Category selection
- Image grid display
- Responsive design

#### `feed/FeedContainer.tsx`
**Purpose**: Main feed container with infinite scroll
**Features**:
- Feed item rendering
- Pagination and loading states
- Pull-to-refresh on mobile

### Booking Components (`book/`, `booking-detail/`)

#### `book/page.tsx`
**Purpose**: Booking flow management
**Features**:
- Package selection
- Booking form
- Payment integration

### Package Components (`pacakge/`)

#### `component.tsx`
**Purpose**: Main package display component
**Features**:
- Hero section
- Story and experience sections
- Gallery display
- Testimonials
- Booking form

#### `packagesList.tsx`
**Purpose**: List of available packages
**Features**: Package cards with pricing and details

### Quote Components (`get-a-quote/`)

#### Multiple step components for quote requests
**Features**:
- Multi-step form flow
- Contact information collection
- Service selection
- Location and date picking

### UI Components (`ui/`)

#### `button.tsx`, `buttons.tsx`
**Purpose**: Reusable button components with variants

#### Additional UI components for forms, dialogs, and layouts

### Common Components (`common-components/`)

#### Shared utility components used across the application

---

## Services Layer (`src/lib/services/`)

### Authentication Services

#### `auth_service.tsx`
**Purpose**: Token management and storage
**Features**:
- JWT token handling
- Local storage management
- Authentication state persistence

#### `auth-apis.tsx`
**Purpose**: Authentication API calls
**Features**:
- Login/logout functionality
- User registration
- Google OAuth integration
- Password reset

#### `auth-hook.tsx`
**Purpose**: Authentication React hooks
**Features**:
- Authentication state management
- Login/logout actions
- Google OAuth hooks

### Business Logic Services

#### `user-apis.tsx`
**Purpose**: User profile and management APIs
**Features**:
- Profile CRUD operations
- Photo bookmarking
- User blocking and reporting
- Account switching (photographer/client)

#### `package-apis.tsx`
**Purpose**: Photography package management
**Features**:
- Category fetching
- Package details retrieval

#### `add-apis.tsx`
**Purpose**: Content creation APIs
**Features**:
- Quote requests
- Contact form submissions

#### `feed-service.tsx`
**Purpose**: Feed content management
**Features**:
- Feed item fetching
- Filtering and pagination
- Content type handling

#### `shoot-request-service.tsx`
**Purpose**: Photography request management
**Features**:
- Request creation and management
- Bid handling

#### `location-service.tsx`
**Purpose**: Location-based services
**Features**: Google Maps integration and location handling

#### `booking.tsx`
**Purpose**: Booking management services

---

## Data Models (`src/lib/models/`)

### Core Models

#### `user.tsx`
**Purpose**: User profile data structure
**Fields**: ID, name, email, profile info, photographer details

#### `booking.tsx`, `booking-item.tsx`
**Purpose**: Booking and booking item data structures

#### `package-model.tsx`
**Purpose**: Photography package data structure

#### `search-data.tsx`
**Purpose**: Search and category data structures

#### `home_data.tsx`
**Purpose**: Home page data structures

#### `dashboard-data.tsx`
**Purpose**: Dashboard analytics data structures

#### Additional models for various data entities

---

## Utility Functions (`src/lib/utils/`)

### Constants (`constants/`)

#### `env.tsx`
**Purpose**: Environment configuration
**Configuration**:
- API base URL: `https://api.nyoko.com/api/`
- Google Maps API key
- Google OAuth credentials
- App version and settings

#### Additional constant files for app configuration

### Functions (`functions/`)

#### `api_manager.tsx`
**Purpose**: Centralized API request handling
**Features**:
- Authenticated and non-authenticated requests
- Base URL management
- Request/response interceptors

#### Additional utility functions

### Other Utilities

#### `toast.ts`
**Purpose**: Toast notification management

#### `utils.tsx`
**Purpose**: General utility functions

#### `validation.tsx`
**Purpose**: Form validation helpers

---

## Hooks (`src/lib/hooks/`)

#### `useInfiniteScroll.ts`
**Purpose**: Infinite scroll functionality for feeds

#### `usePullToRefresh.ts`
**Purpose**: Pull-to-refresh functionality for mobile

---

## Type Definitions (`src/types/`)

#### `google-auth.d.ts`
**Purpose**: Google authentication type definitions

#### `location.tsx`
**Purpose**: Location-related type definitions

#### `map-location-category.tsx`
**Purpose**: Map and category type definitions

---

## Static Assets (`public/`)

### App Icons (`app-icons/`)
- Application icons and logos
- Navigation icons
- Feature-specific icons (booking, calendar, chat, etc.)
- Status indicators (success, error)

### Package Icons (`packages-icons/`)
- Photography service type icons
- Category-specific imagery

### Other Assets
- Favicon and app icons
- Apple app site association file

---

## Key Features and Functionality

### 1. **Authentication System**
- Email/password authentication
- Google OAuth integration
- JWT token management
- Role-based access (photographer/client)

### 2. **Photography Feed**
- Infinite scroll photo feed
- Category-based filtering
- Location-based content
- Like/bookmark functionality

### 3. **Booking System**
- Package browsing and selection
- Custom request creation
- Quote management
- Booking workflow

### 4. **Map Integration**
- Google Maps for location selection
- Photo location display
- Interactive map browsing
- Location-based filtering

### 5. **Content Management**
- Photo upload with location tagging
- Portfolio management
- Content moderation

### 6. **User Profiles**
- Photographer portfolios
- Client profiles
- Settings management
- Account switching

### 7. **Mobile-First Design**
- Responsive layout
- Touch-friendly interface
- Bottom navigation
- Pull-to-refresh

---

## Integration Points

### Backend API
- RESTful API integration with Django backend
- JWT authentication
- File upload handling
- Real-time updates

### Third-Party Services
- Google Maps API for location services
- Google OAuth for authentication
- Google Analytics for tracking
- Payment processing integration

### Development Tools
- TypeScript for type safety
- ESLint for code quality
- Tailwind CSS for styling
- SWR for data fetching

---

## Development Workflow

### Build Process
- Next.js build system
- TypeScript compilation
- Tailwind CSS processing
- Asset optimization

### Deployment
- GitHub Actions for CI/CD
- DigitalOcean deployment
- Environment-specific configurations
- Automated testing and deployment

This documentation provides a comprehensive overview of the Nyoko frontend codebase, detailing the purpose and functionality of each major component, service, and feature within the application.



