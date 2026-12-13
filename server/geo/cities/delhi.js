// Delhi approximate area gazetteer (20 major areas).
// Coordinates are approximate, verify: city-scale centroids only, not survey data.

export default {
  name: 'Delhi',
  approximate: true,
  note: 'approximate, verify',
  centre: { lat: 28.6139, lng: 77.2090 },
  radiusM: 30000,
  areas: [
    { name: 'Connaught Place', lat: 28.6315, lng: 77.2167, aliases: ['Connaught Place', 'CP', 'कनॉट प्लेस'] },
    { name: 'Karol Bagh', lat: 28.6517, lng: 77.1906, aliases: ['Karol Bagh', 'करोल बाग', 'करोल बाग़'] },
    { name: 'Dwarka', lat: 28.5921, lng: 77.0460, aliases: ['Dwarka', 'द्वारका'] },
    { name: 'Rohini', lat: 28.7041, lng: 77.1025, aliases: ['Rohini', 'रोहिणी'] },
    { name: 'Lajpat Nagar', lat: 28.5677, lng: 77.2433, aliases: ['Lajpat Nagar', 'लाजपत नगर'] },
    { name: 'Saket', lat: 28.5245, lng: 77.2066, aliases: ['Saket', 'साकेत'] },
    { name: 'Hauz Khas', lat: 28.5494, lng: 77.2001, aliases: ['Hauz Khas', 'हौज़ खास', 'हौज खास'] },
    { name: 'Chandni Chowk', lat: 28.6506, lng: 77.2303, aliases: ['Chandni Chowk', 'चांदनी चौक', 'चाँदनी चौक'] },
    { name: 'Vasant Kunj', lat: 28.5293, lng: 77.1538, aliases: ['Vasant Kunj', 'वसंत कुंज'] },
    { name: 'Janakpuri', lat: 28.6219, lng: 77.0878, aliases: ['Janakpuri', 'जनकपुरी'] },
    { name: 'Rajouri Garden', lat: 28.6492, lng: 77.1225, aliases: ['Rajouri Garden', 'राजौरी गार्डन'] },
    { name: 'Pitampura', lat: 28.6980, lng: 77.1310, aliases: ['Pitampura', 'पीतमपुरा'] },
    { name: 'Greater Kailash', lat: 28.5482, lng: 77.2389, aliases: ['Greater Kailash', 'GK', 'ग्रेटर कैलाश'] },
    { name: 'Nehru Place', lat: 28.5491, lng: 77.2533, aliases: ['Nehru Place', 'नेहरू प्लेस'] },
    { name: 'Mayur Vihar', lat: 28.6095, lng: 77.2940, aliases: ['Mayur Vihar', 'मयूर विहार'] },
    { name: 'Preet Vihar', lat: 28.6400, lng: 77.2953, aliases: ['Preet Vihar', 'प्रीत विहार'] },
    { name: 'Shahdara', lat: 28.6736, lng: 77.2892, aliases: ['Shahdara', 'शाहदरा'] },
    { name: 'Malviya Nagar', lat: 28.5355, lng: 77.2119, aliases: ['Malviya Nagar', 'मालवीय नगर'] },
    { name: 'Defence Colony', lat: 28.5733, lng: 77.2330, aliases: ['Defence Colony', 'डिफेंस कॉलोनी'] },
    { name: 'Okhla', lat: 28.5358, lng: 77.2732, aliases: ['Okhla', 'ओखला'] },
  ],
};
