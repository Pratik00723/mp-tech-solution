
import fs from 'fs/promises';
import path from 'path';
import { parse } from 'csv-parse/sync';

interface BusinessData {
    field: string;
    value: string;
}

// This function now robustly finds the CSV at the project root
async function readData(): Promise<BusinessData[]> {
    try {
        // Correctly locate the project root to find the CSV
        const csvPath = path.join(process.cwd(), 'mp-tech-solution', 'Data 01(Sheet1).csv');
        const content = await fs.readFile(csvPath, 'utf-8');
        const records = parse(content, {
            columns: true,
            skip_empty_lines: true
        });
        return records;
    } catch (error) {
        console.error("--- FATAL: Could not read or parse Data 01(Sheet1).csv ---", error);
        // Return an empty array to prevent the site from crashing on .map()
        return [];
    }
}

export async function getServiceAreas(): Promise<string[]> {
    const data = await readData();
    const areas = data
        .filter(row => row.field === 'service_area')
        .map(row => row.value);
    return [...new Set(areas)];
}

export async function getServices(): Promise<string[]> {
    const data = await readData();
    const services = data
        .filter(row => row.field === 'service')
        .map(row => row.value);
    return [...new Set(services)];
}