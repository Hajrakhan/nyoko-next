export function formatTime(hour : number, minute :number) {
    if (hour == null || minute == null) return '';
  
    const formattedHour = hour < 10 ? `0${hour}` : hour.toString();
    const formattedMinute = minute < 10 ? `0${minute}` : minute.toString();
  
    return `${formattedHour}:${formattedMinute}`;
  }
  