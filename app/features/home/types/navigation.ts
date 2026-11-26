import { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
    Today: undefined;
    Workouts: undefined;
    Ranks: undefined;
    Profile: undefined;
};

export type MainStackParamList = {
    Tabs: NavigatorScreenParams<TabParamList>;
    CreateActivity: undefined;
};
