export const CAR_TYPES = [
    {
        id: '1',
        type: 'Urban Go',
        image: 'https://img.icons8.com/color/96/fiat-500.png', // Placeholder or use icon
        price: 150,
        ratePerKm: 17,
        time: '4 mins',
        description: 'Affordable, compact rides',
        capacity: 4,
    },
    {
        id: '2',
        type: 'Urban Moto',
        image: 'https://img.icons8.com/color/96/motorcycle.png',
        price: 60,
        ratePerKm: 14,
        time: '2 mins',
        description: 'Fast, affordable bike rides',
        capacity: 1,
    },
    {
        id: '3',
        type: 'Urban Permier',
        image: 'https://img.icons8.com/color/96/sedan.png',
        price: 220,
        ratePerKm: 20,
        time: '6 mins',
        description: 'Comfortable sedans, top drivers',
        capacity: 4,
    },
];

export const MOCK_NEARBY_CARS = [
    {
        id: 'c1',
        latitude: 37.78825 + 0.002,
        longitude: -122.4324 + 0.002,
        heading: 45,
    },
    {
        id: 'c2',
        latitude: 37.78825 - 0.003,
        longitude: -122.4324 + 0.001,
        heading: 180,
    },
    {
        id: 'c3',
        latitude: 37.78825 + 0.001,
        longitude: -122.4324 - 0.004,
        heading: 270,
    }
];
