export function formatDate(inputDate) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const date = new Date(inputDate);
  const day = date.getUTCDate();
  const monthIndex = date.getUTCMonth();
  const year = date.getUTCFullYear();

  const formattedDay = day < 10 ? `0${day}` : day;

  const formattedMonth = months[monthIndex];

  return `${formattedDay} ${formattedMonth} ${year}`;
}
