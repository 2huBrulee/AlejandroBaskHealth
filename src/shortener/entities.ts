export interface UrlMapping {
  shortId: string;
  originalUrl: string;
  createdAt: Date;
}

export interface UrlVisitEvent {
  shortUrl: string;
  accessedAt: Date;
  ip: string;
  userAgent: string;
}

export interface VisitorData {
  ip: string;
  userAgent: string;
}
