export const PASSWORD_MIN_LENGTH = 6;

export const validatePassword = (password: string) => {
	if (!password) return null;
	if (password.length < PASSWORD_MIN_LENGTH) {
		return `Minimum ${PASSWORD_MIN_LENGTH} caractères requis.`;
	}
	return null;
};
