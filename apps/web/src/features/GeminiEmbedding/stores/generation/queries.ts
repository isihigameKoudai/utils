import type { QueriesProps } from '@utils/modules/i-state';

import {
	createGenerationResult,
	type GenerationResult,
	isGenerationResultEmpty,
} from '../../domains/models/generationResult';

import type { GenerationState } from './type';

export const queries = {
	result: (state): GenerationResult | null => {
		if (!state.result || isGenerationResultEmpty(state.result)) return null;
		return createGenerationResult(state.result);
	},

	hasResult: (state): boolean => {
		return state.result !== null && !isGenerationResultEmpty(state.result);
	},

	isLoading: (state): boolean => state.isLoading,

	error: (state): string | null => state.error,
} satisfies QueriesProps<GenerationState>;
