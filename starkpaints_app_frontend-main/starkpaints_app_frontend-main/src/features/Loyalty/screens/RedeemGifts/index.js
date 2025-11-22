import { BottomSheetBackdrop, BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, SafeAreaView, Text, StatusBar } from 'react-native';
import ThemedText from '../../../../core/components/ThemedText';
import useGlobelStyle from '../../../../core/assets/Style/GlobelStyle';
import { useTranslation } from 'react-i18next';
import FastImage from 'react-native-fast-image';
import AppLoader, { AppLoader2 } from '../../../../core/components/Loader/AppLoader';
import * as Animatable from 'react-native-animatable';
import Trophy from '../../../../core/assets/icons/Trophy.svg'
import Coin from '../../../../core/assets/icons/CoinGold.svg'
import { styles } from './styles';
import { TabBarLayout } from '../../../../core/utils/Constant';
import { Images } from '../../../../core/assets';
import RedeemPoint from '../PointHistory/RedeemPoint';
import Summary from '../PointHistory/Summary';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { useGiftGallery } from '../../../../api/hooks/useMasters';
import { RefreshControl, ScrollView } from 'react-native-gesture-handler';
import useTheme from '../../../../core/components/Theme/useTheme';
import { useSavedAddress } from '../../../../core/components/FormManager/AddressFormScreen';
import Toast from 'react-native-toast-message';
import ReactNativeHapticFeedback from "react-native-haptic-feedback";
import { StatusBarHeader } from '../../../../core/components/StatusBar/StatusBar';
import { IconButton } from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import { HelpIcon, LeftArrowIcon, ShareIcon } from '../../../../core/assets/SVGs/svg';
import { handleShare } from '../Home/LoyaltyHome';
import { AuthContext } from '../../../../auth/AuthContext';
import { AuthorizationScreen } from '../../../../core/components/No_Internet_Connection/AppNoInternet';


export const Card = ({ balance, openBottomSheet=()=>{}, item, index, navigation }) => {
    const activeTheme = useTheme()
    const GlobelStyle = useGlobelStyle()

    const hapticOptions = {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
    };
    const eligiblityHandler = () => {
        Toast.show({ type: 'error', text1: 'You are not eligible for this gift', text2: "kindly earn more points to avail this gift", visibilityTime: 2000 })
        ReactNativeHapticFeedback.trigger("notificationError", hapticOptions)
    }
    return (
        <TouchableOpacity onPress={() => { (balance >= (item?.gift_point || item?.point_range_value)) ? openBottomSheet(item) : eligiblityHandler() }} key={'key' + index} style={[{ width: '100%', borderWidth: 0.2, borderColor: '#aaa', marginBottom: 5, backgroundColor: activeTheme.section, padding: 5, borderRadius: 3, gap: 5, alignItems: 'center' }, GlobelStyle.flexDirectionRow, GlobelStyle.justifyContentBetween]}>
                <FastImage
                    style={[{ width: 30, height: 30 }]}
                    resizeMode={FastImage.resizeMode.stretch}
                    source={Images[item?.gift_type?.toLowerCase()]}
                />
            <View style={{ flex: 1 }}>
                <View style={[{ flex: 1, justifyContent: 'center' }]}>
                    <ThemedText style={{ fontSize: 14, fontWeight: 'bold' }}>{item?.title}</ThemedText>
                </View>
                <View style={{ flexDirection: 'row' }}>
                    <View style={{
                        backgroundColor: '#EFF3FF',
                        // borderWidth: 1,
                        // borderColor: '#9BB1F0',
                        borderRadius: 30,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 5,
                        paddingVertical: 3
                    }}>

                        {/* <Coin width={22} height={22} fill="#FFD700" /> */}
                        {item?.gift_type?.toLowerCase() == 'gift' && <ThemedText style={{ fontWeight: "bold", fontSize: 10, color: "#003EEE" }}>{item?.gift_point} Pts</ThemedText>}
                        {/*  to {item?.range_end} */}
                        {item?.gift_type?.toLowerCase() == 'cash' && <ThemedText style={{ fontWeight: "bold", fontSize: 10, color: "#003EEE" }}>{item?.point_range_value} Pts </ThemedText>}
                    </View>
                </View>
            </View>
            <View style={{
                borderWidth: 0.5,
                borderColor: "#8768d5ff",
                borderRadius: 5,
                paddingHorizontal: 5,
                paddingVertical: 3,
                alignItems: 'center', justifyContent: 'center',
                flexDirection: 'row',
                marginRight: 5
            }}>

                <Text style={{ textAlign: 'center', color: (balance < (item?.gift_point || item?.point_range_value)) ? '#ccc' : '#3600C0', fontWeight: 'bold' }}>Claim</Text>
            </View>
        </TouchableOpacity>
    )
}


const RedeemGifts = ({disableHeader=false, navigation, route }) => {
    const [refreshing, setRefreshing] = useState(false);
    const { refetch, data: giftList, isFetching } = useGiftGallery({ filter: {} })
    const { loginData, setLoginData } = useContext(AuthContext)
    const GlobelStyle = useGlobelStyle();
    const activeTheme = useTheme()
    const SheetStack = createStackNavigator();
    const [redeemItemDetails, setRedeemItemDetails] = useState(null)
    const [isSummaryActive, setIsSummaryActive] = useState(false)
    const { t } = useTranslation();
    const [start, setStart] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [activeItem, setActiveItem] = useState(null)
    const bottomSheetRef = useRef(null);

    
    useEffect(()=>{
        if(route?.params?.from == 'top_five_gifts' && route?.params?.item){
            setTimeout(() => {
                openBottomSheet(route?.params?.item)
            }, 500);
        }
    }, [])
    
        useFocusEffect(
      React.useCallback(() => {
        const route = navigation.getState().routes.find(r => r.name === 'LoyaltyGiftGallery');
        if (route?.params?.keepSheetOpen) {
            setActiveItem(route?.params?.item)
          bottomSheetRef.current?.present();
        }
      }, [navigation])
    );


    const { address: savedAddress, deleteAddress, fetchAddress: fetchSavedAddress, deleteAddress: resetAddress } = useSavedAddress();

    // Use useFocusEffect for better focus handling
    useFocusEffect(
        useCallback(() => {
            console.log('RedeemPoint screen focused, fetching saved address...');
            fetchSavedAddress();
        }, [fetchSavedAddress])
    );

    
    const openBottomSheet = (item) => {
        setActiveItem(item)
        bottomSheetRef.current?.present();
    }
    const closeBottomSheet = () => {bottomSheetRef.current.dismiss(); refetch()};

    const AnimatedButton = Animatable.createAnimatableComponent(TouchableOpacity);
    const [activeTab, setActiveTab] = useState(0)
    let onEndReachedCalledDuringMomentum = true;

    const ROUTES = [
        { key: 'Earn', title: 'Earn', payload: 'Earn' },
        { key: 'Redeem', title: 'Redeem', payload: 'Redeem' },
        { key: 'History', title: 'History', payload: 'History' },
    ];

    const filterRenderTabBar = props => (
        <TabBarLayout
            props={{ ...props }}
            activeColor="#3a459c"
            tabWidth={3} // auto, count of visible tabs
            isSecondaryTab={false}
        // indicatorStyle={{backgroundColor: '#E9F6FF', height: '100%'}}
        />
    );

    const renderTypeScene = ({ route, mode }) => {
        return <View style={[styles.layoutWrapper]}>

            <ScrollView style={{ backgroundColor: '#fff', padding: 5, borderRadius: 5 }} 
            
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <Text style={{
                        flex: 1,
                        fontWeight: 'bold',
                        fontSize: 16,
                        marginBottom: 10,
                        color: '#000'
                    }}>Rewards</Text>
                </View>
                {giftList?.data?.result?.map((item, index) => <Card balance={giftList?.data?.points} openBottomSheet={openBottomSheet} item={item} navigation={navigation} index={index} />)}
            </ScrollView>
            {/* <FlatList
                data={giftList?.data?.result}
                onMomentumScrollBegin={() => {
                    onEndReachedCalledDuringMomentum = false;
                }}
                keyExtractor={(item) => item.id?.toString()}
                refreshControl={
                    <RefreshControl
                        refreshing={isFetching && !isLoading}
                        onRefresh={onRefresh}
                    />
                }
                initialNumToRender={10}
                windowSize={10}
                numColumns={2}
                ListEmptyComponent={
                    <View style={{ marginTop: 200 }}>
                        <AppNoDataFound title={isRefreshing ? t("Please wait...") : t('No Data Available')} />
                    </View>
                }
                renderItem={({ item, index }) => <Card openBottomSheet={openBottomSheet} item={item} navigation={navigation} index={index} />}
            /> */}
        </View>
    };

    const onRefresh = () => {
        refetch({ filter: {} })

         setRefreshing(true);
        // simulate network request
        setTimeout(() => {
            setRefreshing(false);
        }, 1500);
    };

    if (loginData?.status_of_profile?.toLowerCase() != 'approved') {
          return <AuthorizationScreen image={Images.scanNotAllowed} imageSize={'contain'} handler={false} title={"Not Allowed To Redeem"} message={"You can't redeem a gift as your profile is not approved yet. kindly contact to admin"} />
        }


    return (
        <>
            <View style={styles.headerSection}>
                {!disableHeader && <>
                    <LinearGradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    colors={['#CE90FF', '#3600C0']}
                    style={styles.card}>
                    <StatusBarHeader height={StatusBar.currentHeight} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        {/* <IconButton
                            onPress={() => navigation.goBack()}
                            icon={'arrow-left'}
                            // style={{ backgroundColor: activeTheme.Light }}
                            size={22}
                        /> */}

                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <LeftArrowIcon/>
                        </TouchableOpacity>
                        <Text style={{
                            flex: 0.8,
                            textAlign: 'center',
                            color: "#fff",
                            fontSize: 18,
                            fontWeight: "bold",
                        }}>{t("Redeem points")}</Text>
                        <TouchableOpacity onPress={() => navigation.navigate("FAQ")}>
                            <HelpIcon
                                icon={'arrow-left'}
                                style={{ marginRight: 10 }}
                                width={30}
                                height={30}
                                fill="#fff"
                                stroke='#fff'
                                strokeWidth={0.1}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* <View style={[GlobelStyle.flexDirectionRow, GlobelStyle.justifyContentBetween, GlobelStyle.alignItemsEnd]}>
                        <ThemedText style={[styles.text, styles.subHeader, { marginTop: 10 }, styles.brown]}>Current Points</ThemedText>
                        <ThemedText style={[styles.text, styles.pointValue]}>{giftList?.data?.points}</ThemedText>
                    </View> */}
                </LinearGradient>

                <View style={{
                    backgroundColor: '#fff',
                    marginHorizontal: 15,
                    borderRadius: 10,
                    marginBottom: 10,
                    marginTop: -55,
                    padding: 10,

                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 5,
                }}>
                    <View style={{
                        flexDirection: 'row',
                        gap: 10,
                        alignItems: 'center',
                    }}>
                        {/* <FastImage
                            style={[{ width: 35, height: 35 }]}
                            resizeMode={FastImage.resizeMode.stretch}
                            source={Images.cash}
                        /> */}
                        <Coin height="40" width="40" />
                        <View style={{ flex: 1 }}>
                            <Text style={{
                                fontWeight: "bold",
                                fontSize: 22,
                                color: "#000"
                            }}>{giftList?.data?.points} pts</Text>
                            <Text style={{
                                fontSize: 12
                            }}>{t("Current Balance")}</Text>
                        </View>

                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: 10
                        }}>
                            <Text style={{
                                fontWeight: "bold",
                                fontSize: 32,
                                color: "#3600C0"
                            }}>{giftList?.data?.result?.filter(
                                (item) => giftList?.data?.points >= (item?.gift_point || item?.point_range_value)
                            )?.length}</Text>
                            <Text style={{
                                fontSize: 12,
                                fontWeight: "bold",
                                color: activeTheme.text
                            }}>{`${t("Reward")}\n${t("ready to claim")}`}</Text>
                        </View>
                    </View>

                    {/* <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View>
                            <Text style={{ fontWeight: 'bold', color: activeTheme.text }}>Referral Code</Text>
                            <Text style={{ fontWeight: 'bold', color: '#000' }}>basiq360.com/loyalty/referral</Text>
                        </View>
                        <View>
                            <TouchableOpacity onPress={handleShare} style={{
                                borderWidth: 1,
                                borderColor: "#3600C0",
                                borderRadius: 5,
                                paddingHorizontal: 5,
                                paddingVertical: 3,
                                alignItems: 'center', justifyContent: 'center',
                                flexDirection: 'row'
                            }}>
                                <ShareIcon width={16} height={16} fill={"#3600C0"} />
                                <Text style={{ textAlign: 'center', color: '#3600C0' }}> Share</Text>
                            </TouchableOpacity>
                        </View>
                    </View> */}
                </View>
                </>}
            </View>
            <SafeAreaView style={[{ backgroundColor: activeTheme.maincontainer, borderTopLeftRadius: 20, borderTopRightRadius: 20, flex: 1 }]}>
                {
                    <View style={GlobelStyle.GiftGalleryrewardsContainer}>
                        {renderTypeScene({ route: '', mode: '' })}
                        {/* <TabView
                                renderTabBar={filterRenderTabBar}
                                navigationState={{ index: activeTab, routes: ROUTES }}
                                renderScene={renderTypeScene}
                                onIndexChange={setActiveTab}
                                lazy
                                initialLayout={{ width: '100%' }}
                                style={styles.tabView}
                            /> */}

                    </View>
                }

            </SafeAreaView >



            <BottomSheetModalProvider>
                <BottomSheetModal
                    index={0}
                    ref={bottomSheetRef}
                    snapPoints={['90%']}
                    enablePanDown={false}
                    enablePanDownToClose={false}
                    backdropComponent={(props) => (
                        <BottomSheetBackdrop
                            {...props}
                            appearsOnIndex={0}
                            disappearsOnIndex={-1}
                            pressBehavior="none" // disables tap to close
                        />
                    )}
                    keyboardBehavior="interactive" // important!
                    keyboardBlurBehavior="restore" // optional, better UX
                    onChange={(index) => {
                        if (index === -1) {
                            closeBottomSheet();
                        }
                    }}
                >

                    <NavigationContainer independent={true}>
                        <SheetStack.Navigator screenOptions={{ headerShown: false }}>
                            <SheetStack.Screen name="pointDetails">
                                {() => <ScrollView>
                                    <RedeemPoint deleteAddress={deleteAddress} savedAddress={savedAddress} fetchSavedAddress={fetchSavedAddress} resetAddress={resetAddress} navigation={navigation} setRedeemItemDetails={setRedeemItemDetails} activeItem={activeItem} setIsSummaryActive={setIsSummaryActive} availablePoints={giftList?.data?.points} closeBottomSheet={closeBottomSheet} />
                                </ScrollView>}
                            </SheetStack.Screen>
                            <SheetStack.Screen name="pointSummary">
                                {() => <ScrollView>
                                    <Summary redeemItemDetails={redeemItemDetails} activeData={activeItem} setIsSummaryActive={setIsSummaryActive} availablePoints={giftList?.data?.points} closeBottomSheet={closeBottomSheet} />
                                </ScrollView>}
                            </SheetStack.Screen>
                        </SheetStack.Navigator>
                    </NavigationContainer>


                    {/* {isSummaryActive ? <Summary setIsSummaryActive={setIsSummaryActive} /> : <RedeemPoint setIsSummaryActive={setIsSummaryActive} closeBottomSheet={closeBottomSheet} />} */}
                </BottomSheetModal>
            </BottomSheetModalProvider>
        </>

    );
};





export default RedeemGifts;