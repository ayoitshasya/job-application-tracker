const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// True when an active application (Applied or Interview) has had no update for 7+ days.
// Offer and Rejected are finished, so they are never highlighted.
export function isStale(application) {
  if (application.status !== 'Applied' && application.status !== 'Interview') return false;
  return Date.now() - new Date(application.lastUpdated).getTime() >= SEVEN_DAYS;
}
