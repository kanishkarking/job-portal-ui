import { jobs, companiesData } from '../data/mockData';
import { delay } from '../utils/delay';

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};

const normalizeCompany = (company) => ({
  ...company,
  locations: Array.isArray(company.locations)
    ? company.locations
    : String(company.locations || '')
        .split(',')
        .map(l => l.trim())
        .filter(Boolean),
  rating: Number.isFinite(Number(company.rating)) && company.rating !== null && company.rating !== ''
    ? Number(company.rating)
    : 0,
});

/**
 * Static companies merged with admin overrides/additions, minus deleted ones
 */
const getMergedCompanies = () => {
  const overrides = readJson('companiesOverrides', {});
  const deletedIds = readJson('deletedCompanyIds', []).map(String);
  const staticIds = new Set(companiesData.map(c => String(c.id)));

  const edited = companiesData.map(c =>
    overrides[c.id] ? { ...c, ...overrides[c.id], id: c.id } : c
  );
  const added = Object.values(overrides).filter(c => !staticIds.has(String(c.id)));

  return [...edited, ...added]
    .filter(c => !deletedIds.includes(String(c.id)))
    .map(normalizeCompany);
};

/**
 * Fetch all companies with their jobs
 */
export const fetchCompanies = async () => {
  await delay();
  return getMergedCompanies().map(company => ({
    ...company,
    jobs: jobs.filter(job => job.companyId === company.id),
  }));
};

/**
 * Fetch all jobs from all companies
 */
export const fetchAllJobs = async () => {
  await delay();
  // Include any employer-posted jobs from localStorage
  const globalPostedJobs = JSON.parse(localStorage.getItem('globalPostedJobs') || '[]');
  return [...jobs, ...globalPostedJobs];
};

/**
 * Fetch a single company by ID
 */
export const fetchCompanyById = async (id) => {
  await delay();
  return getMergedCompanies().find(c => c.id === parseInt(id)) || null;
};

/**
 * Fetch a company by name (for detail pages that use company name in URL)
 */
export const fetchCompanyByName = async (name) => {
  await delay();
  const companies = getMergedCompanies().map(company => ({
    ...company,
    jobs: jobs.filter(job => job.companyId === company.id),
  }));
  return companies.find(
    c => c.name.toLowerCase().replace(/[^a-z0-9]/g, '') === name.toLowerCase().replace(/[^a-z0-9]/g, '')
  ) || null;
};
