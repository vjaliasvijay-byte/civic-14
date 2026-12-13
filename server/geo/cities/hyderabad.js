// Hyderabad approximate area gazetteer (20 major areas).
// Coordinates are approximate, verify: city-scale centroids only, not survey data.

export default {
  name: 'Hyderabad',
  approximate: true,
  note: 'approximate, verify',
  centre: { lat: 17.3850, lng: 78.4867 },
  radiusM: 30000,
  areas: [
    { name: 'Banjara Hills', lat: 17.4156, lng: 78.4347, aliases: ['Banjara Hills', 'బంజారా హిల్స్', 'బంజారాహిల్స్'] },
    { name: 'Gachibowli', lat: 17.4401, lng: 78.3489, aliases: ['Gachibowli', 'గచ్చిబౌలి'] },
    { name: 'Madhapur', lat: 17.4483, lng: 78.3915, aliases: ['Madhapur', 'మాధాపూర్'] },
    { name: 'Secunderabad', lat: 17.4399, lng: 78.4983, aliases: ['Secunderabad', 'సికింద్రాబాద్'] },
    { name: 'Jubilee Hills', lat: 17.4326, lng: 78.4071, aliases: ['Jubilee Hills', 'జూబ్లీ హిల్స్', 'జూబ్లీహిల్స్'] },
    { name: 'HITEC City', lat: 17.4435, lng: 78.3772, aliases: ['HITEC City', 'Hitech City', 'Hi-Tech City', 'హైటెక్ సిటీ'] },
    { name: 'Kondapur', lat: 17.4622, lng: 78.3568, aliases: ['Kondapur', 'కొండాపూర్'] },
    { name: 'Kukatpally', lat: 17.4948, lng: 78.3996, aliases: ['Kukatpally', 'KPHB', 'కూకట్‌పల్లి', 'కూకట్పల్లి'] },
    { name: 'Ameerpet', lat: 17.4375, lng: 78.4483, aliases: ['Ameerpet', 'అమీర్‌పేట్', 'అమీర్పేట్'] },
    { name: 'Begumpet', lat: 17.4447, lng: 78.4664, aliases: ['Begumpet', 'బేగంపేట్', 'బేగంపేట'] },
    { name: 'Somajiguda', lat: 17.4239, lng: 78.4583, aliases: ['Somajiguda', 'సోమాజిగూడ'] },
    { name: 'Panjagutta', lat: 17.4259, lng: 78.4512, aliases: ['Panjagutta', 'Punjagutta', 'పంజాగుట్ట'] },
    { name: 'Miyapur', lat: 17.4968, lng: 78.3614, aliases: ['Miyapur', 'మియాపూర్'] },
    { name: 'Dilsukhnagar', lat: 17.3688, lng: 78.5247, aliases: ['Dilsukhnagar', 'Dilsukh Nagar', 'దిల్‌సుఖ్‌నగర్', 'దిల్సుఖ్ నగర్'] },
    { name: 'LB Nagar', lat: 17.3457, lng: 78.5522, aliases: ['LB Nagar', 'L B Nagar', 'ఎల్బీ నగర్', 'ఎల్ బి నగర్'] },
    { name: 'Uppal', lat: 17.4058, lng: 78.5591, aliases: ['Uppal', 'ఉప్పల్'] },
    { name: 'Charminar', lat: 17.3616, lng: 78.4747, aliases: ['Charminar', 'చార్మినార్'] },
    { name: 'Abids', lat: 17.3905, lng: 78.4760, aliases: ['Abids', 'అబిడ్స్'] },
    { name: 'Nampally', lat: 17.3886, lng: 78.4669, aliases: ['Nampally', 'నాంపల్లి'] },
    { name: 'Mehdipatnam', lat: 17.3951, lng: 78.4404, aliases: ['Mehdipatnam', 'మెహదీపట్నం'] },
  ],
};
