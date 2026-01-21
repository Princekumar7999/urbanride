export type RootStackParamList = {
    Login: undefined;
    Signup: undefined;
    Home: { destination?: any } | undefined;
    LocationSearch: undefined;
    Payment: { amount: number };
    PaymentSuccess: { rideId?: string };
    PaymentFailure: undefined;
    RideRating: { rideId: string };
    RideHistory: undefined;
    Profile: undefined;
};
