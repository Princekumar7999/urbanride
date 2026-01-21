export type RootStackParamList = {
    Login: undefined;
    Signup: undefined;
    Home: { destination?: any } | undefined;
    LocationSearch: undefined;
    Payment: { amount: number };
    PaymentSuccess: undefined;
    PaymentFailure: undefined;
    RideRating: undefined;
    RideHistory: undefined;
};
