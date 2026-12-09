import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';

export const timeAgo = (iso: string): string => `${formatDistanceToNowStrict(parseISO(iso))} ago`;
export const dateTime = (iso: string): string => format(parseISO(iso), 'MMM d, yyyy HH:mm');
export const dayLabel = (date: string): string => format(parseISO(date), 'MMM d, yyyy');
