import { z } from "zod";

export const AIEvaluationSchema = z.object({
  intent: z.enum([
    "answer_attempt",
    "show_solution",
    "off_topic",
    "prompt_injection",
  ]),
  correctness: z.enum(["correct", "partial", "incorrect", "not_applicable"]),
  missingConcepts: z.array(z.string()),
  misconceptionTags: z.array(z.string()),
  containsClue: z.boolean(),
  suggestedAction: z.enum([
    "complete",
    "clarification",
    "hint",
    "redirect",
    "reveal_solution",
  ]),
  tutorResponse: z.string(),
});

export type AIEvaluationSchemaOutput = z.infer<typeof AIEvaluationSchema>;
