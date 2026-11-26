import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MainStackParamList, TabParamList } from "../types/navigation";
import HomeView from "../views/HomeView";
import CreateActivityView from "../views/CreateActivityView";
import ActivityTrackerView from "../views/ActivityTrackerView";
import LeaderboardView from "../views/LeaderboardView";
import SettingsView from "../views/SettingsView";
import TabBar from "../../../components/ui/TabBar";
import theme from "../../../constants/theme";

const MainStack = createStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function Tabs() {
    return (
        <Tab.Navigator
            tabBar={(props) => <TabBar {...props} />}
            screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.colors.background } } as any}
        >
            <Tab.Screen name="Today" component={HomeView} />
            <Tab.Screen name="Workouts" component={ActivityTrackerView} />
            <Tab.Screen name="Ranks" component={LeaderboardView} />
            <Tab.Screen name="Profile" component={SettingsView} />
        </Tab.Navigator>
    );
}

export function MainNavigator() {
    return (
        <MainStack.Navigator
            screenOptions={{ headerShown: false, cardStyle: { backgroundColor: theme.colors.background } }}
        >
            <MainStack.Screen name="Tabs" component={Tabs} />
            <MainStack.Screen
                name="CreateActivity"
                component={CreateActivityView}
                options={{ presentation: "modal" }}
            />
        </MainStack.Navigator>
    );
}
