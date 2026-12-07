# Google Reviews Integration

This document describes the implementation of Google Reviews fetching functionality in the Next.js application, similar to the Dart/Flutter ReviewController.

## Overview

The implementation includes:
1. **Google Reviews API Route** - Fetches reviews from Google Places API
2. **Enhanced Review Models** - Support for Google review data structure
3. **Review Service** - Handles both local and Google reviews
4. **Updated UI Components** - Display combined reviews with filtering

## Components

### 1. Google Reviews API Route (`/api/google-reviews`)

**File**: `src/app/api/google-reviews/route.tsx`

Fetches Google reviews using the Google Places API and transforms them to match our review structure.

**Usage**:
```typescript
GET /api/google-reviews?place_id=GOOGLE_PLACE_ID
```

**Response**:
```json
{
  "reviews": [...],
  "place_rating": 4.5,
  "total_ratings": 150,
  "status": "success"
}
```

### 2. Enhanced Review Models

**File**: `src/lib/models/review.tsx`

Updated to support:
- Google-specific review data
- Review type distribution in summary
- Google Place rating information

### 3. Review Service

**File**: `src/lib/services/review-service.tsx`

Provides methods for:
- `fetchAllReviews()` - Fetches both local and Google reviews
- `filterReviewsByType()` - Filters reviews by source type
- `calculateReviewSummary()` - Calculates combined statistics
- `submitReview()` - Submits new local reviews

### 4. Updated UI Components

**Files**: 
- `src/lib/components/location/ReviewSection.tsx`
- `src/lib/components/location/ReviewSummaryCard.tsx`

Enhanced to:
- Display combined reviews from multiple sources
- Show review source distribution
- Filter reviews by type (All, App, Google, TripAdvisor)
- Display Google Place rating alongside review statistics

## Usage Example

```typescript
import { ReviewService } from '@/lib/services/review-service';

// Fetch all reviews for a location
const { reviews, summary } = await ReviewService.fetchAllReviews(
  locationId, 
  googlePlacesId
);

// Filter reviews by type
const googleReviews = ReviewService.filterReviewsByType(reviews, 'google');

// Submit a new review
const success = await ReviewService.submitReview(
  locationId,
  5,
  'Great place!',
  googlePlacesId
);
```

## Component Usage

```tsx
<ReviewSection 
  locationId="123"
  googlePlacesId="ChIJN1t_tDeuEmsRUsoyG83frY4"
  isTablet={false}
/>
```

## Features

### Review Filtering
- **All Reviews**: Shows combined local and Google reviews
- **App Reviews**: Shows only reviews submitted through the app
- **Google Reviews**: Shows only Google Places reviews
- **TripAdvisor**: Shows TripAdvisor reviews (if available)

### Review Summary
- Combined average rating from all sources
- Total review count
- Rating distribution (1-5 stars)
- Review count by source type
- Google Place rating display

### Review Submission
- Users can submit reviews through the app
- Reviews are stored locally and immediately reflected in the UI
- Prevents duplicate reviews from the same user

## API Integration

The implementation uses the existing Google Maps API key from `envConsts.GOOGLE_MAP_API_KEY` and follows the same pattern as the Dart implementation:

1. Fetch local reviews from `/files/location-reviews/{locationId}/`
2. Fetch Google reviews from Google Places API
3. Combine and filter results
4. Calculate summary statistics
5. Display in unified interface

## Error Handling

- Graceful fallback when Google Places API is unavailable
- Error messages for failed requests
- Loading states during data fetching
- Retry functionality for failed requests

## Performance Considerations

- Reviews are fetched once and cached in component state
- Tab filtering is done client-side for better performance
- Google API calls are made server-side to protect API keys
- Minimal data transformation for optimal rendering

## Future Enhancements

1. **Caching**: Implement Redis caching for Google reviews
2. **Pagination**: Add pagination for large review sets
3. **Real-time Updates**: WebSocket integration for live review updates
4. **Review Moderation**: Admin interface for review management
5. **Analytics**: Track review engagement and conversion metrics
