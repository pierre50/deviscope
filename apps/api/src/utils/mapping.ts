import camelcaseKeys from "camelcase-keys";

const TECHNICAL_ID_REGEX = /^[A-Z0-9_]+$/;

export function mapToCamel<T>(data: any): T {
	if (!data) return data;
	return camelcaseKeys(data, {
		deep: true,
		exclude: [TECHNICAL_ID_REGEX],
	}) as T;
}
