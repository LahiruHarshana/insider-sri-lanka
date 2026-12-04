/**
 * Database Connection Contract (MongoDB Atlas / Mongoose)
 *
 * Prepared for Milestone 02+ (Courses, Batches, Faculty, Applications, Enquiries).
 * Does not require MONGODB_URI during the initial public website milestone.
 */
export interface DatabaseStatus {
  configured: boolean;
  provider: "mongodb-atlas";
}

export function getDatabaseStatus(): DatabaseStatus {
  return {
    configured: Boolean(process.env.MONGODB_URI),
    provider: "mongodb-atlas",
  };
}
