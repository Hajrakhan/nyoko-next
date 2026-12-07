import { Spa, Hiking, FamilyRestroom, CameraAlt, Explore, Favorite, Help, SportsBasketball, ShoppingCart, Restaurant } from "@mui/icons-material";

const ItineraryConsts={

     moods : ['Relaxation',
    'Adventure',
    'Sightseeing',
    'Exploring',
    'Date',
    'Sports',
    'Food',
    'Shopping'],
   budgets : [
    { label: 'Low', value: 'Low', dollarSigns: '$' },
    { label: 'Medium', value: 'Medium', dollarSigns: '$$' },
    { label: 'High', value: 'High', dollarSigns: '$$$' }
  ],
   companions : ['Alone', 'Family', 'Friends', 'Couple'],
   hourOptions : [1, 2, 3, 4, 5, 6, 7, 8]
}

export default ItineraryConsts;


export const getMoodIcon = (mood: string): React.ReactElement => {
  switch (mood) {
    case 'Relaxation': return (
    <div className="flex items-center justify-center ">
    <Spa style={{ fontSize: 14}}  /> 
  </div>)
    case 'Adventure': return (
      <div className="flex items-center justify-center ">
      <Hiking style={{ fontSize: 14}}  /> 
    </div>)
    case 'Sports': return (
      <div className="flex items-center justify-center ">
      <SportsBasketball style={{ fontSize: 14}}  /> 
    </div>)
    case 'Food': return (
      <div className="flex items-center justify-center ">
      <Restaurant style={{ fontSize: 14}}  /> 
    </div>)
    case 'Shopping': return (
      <div className="flex items-center justify-center ">
      <ShoppingCart style={{ fontSize: 14}}  /> 
    </div>)
    case 'Family': return (
      <div className="flex items-center justify-center ">
      <FamilyRestroom style={{ fontSize: 14}}  /> 
    </div>)
    case 'Sightseeing': return (
      <div className="flex items-center justify-center ">
      <CameraAlt style={{ fontSize: 14}}  /> 
    </div>)
    case 'Exploring': return (
      <div className="flex items-center justify-center ">
      <Explore style={{ fontSize: 14}}  /> 
    </div>)
    case 'Date': return (
      <div className="flex items-center justify-center ">
      <Favorite style={{ fontSize: 14}}  /> 
    </div>)
    default: return (
      <div className="flex items-center justify-center ">
      <Help style={{ fontSize: 14}}  /> 
    </div>)
  }
};