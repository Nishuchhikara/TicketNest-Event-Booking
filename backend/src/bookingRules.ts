/** Returns whether the requested ticket count fits within the remaining seats. */
export function hasEnoughSeats(tickets: number, seatsAvailable: number): boolean {
  return tickets <= seatsAvailable;
}
