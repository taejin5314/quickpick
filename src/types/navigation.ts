import { ScoredRestaurant } from './index';

export type RootTabParamList = {
  HomeTab: undefined;
  FoodTab: undefined;
  SavedTab: undefined;
};

export type FoodStackParamList = {
  FoodList: undefined;
  TopPicks: { liked: ScoredRestaurant[]; all: ScoredRestaurant[] };
  RestaurantDetail: { restaurant: ScoredRestaurant };
};

// Saved tab gets its own stack so it can navigate to detail independently
export type SavedStackParamList = {
  SavedList: undefined;
  RestaurantDetail: { restaurant: ScoredRestaurant };
};
