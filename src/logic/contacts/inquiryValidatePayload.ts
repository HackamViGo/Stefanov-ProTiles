/**
 * @file server-side inquiry field validation errors.
 */

import { isBranchId } from "../../contracts/calculator/branchIds";
import { calculatorBranchToServiceCategory } from "../../contracts/calculator/calculatorHandoff";
import { isInquiryServiceCategoryId } from "../../contracts/contacts/inquiryServiceCategories";
import type { InquiryPayload } from "./inquiryTypes";
import {
  INQUIRY_FIELD_LIMITS,
  isPlausibleInquiryEmail,
  isPlausibleInquiryPhone,
  isWithinInquiryFieldLimit,
} from "./inquiryFieldRules";

function validateIdentityFields(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  if (payload.name.trim() === "") {
    fieldErrors["name"] = "required";
  } else if (
    !isWithinInquiryFieldLimit(payload.name, INQUIRY_FIELD_LIMITS.name)
  ) {
    fieldErrors["name"] = "too_long";
  }
  if (payload.phone.trim() === "") {
    fieldErrors["phone"] = "required";
  } else if (!isPlausibleInquiryPhone(payload.phone)) {
    fieldErrors["phone"] = "invalid";
  }
  if (payload.email.trim() === "") {
    fieldErrors["email"] = "required";
  } else if (!isPlausibleInquiryEmail(payload.email)) {
    fieldErrors["email"] = "invalid";
  }
}

function validateLocationAndMessage(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  if (payload.location.trim() === "") {
    fieldErrors["location"] = "required";
  } else if (
    !isWithinInquiryFieldLimit(payload.location, INQUIRY_FIELD_LIMITS.location)
  ) {
    fieldErrors["location"] = "too_long";
  }
  if (
    !isWithinInquiryFieldLimit(payload.message, INQUIRY_FIELD_LIMITS.message)
  ) {
    fieldErrors["message"] = "too_long";
  }
}

function validateServiceCategory(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  if (payload.serviceCategory.trim() === "") {
    fieldErrors["serviceCategory"] = "required";
  } else if (!isInquiryServiceCategoryId(payload.serviceCategory)) {
    fieldErrors["serviceCategory"] = "invalid";
  }
}

function validateCalculatorSizes(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  if (
    !isWithinInquiryFieldLimit(
      payload.companyWebsite,
      INQUIRY_FIELD_LIMITS.companyWebsite,
    )
  ) {
    fieldErrors["companyWebsite"] = "too_long";
  }
  if (payload.calculatorAnswersJson !== undefined) {
    if (
      !isWithinInquiryFieldLimit(
        payload.calculatorAnswersJson,
        INQUIRY_FIELD_LIMITS.calculatorAnswersJson,
      )
    ) {
      fieldErrors["calculatorAnswersJson"] = "too_long";
    }
  }
  if (payload.calculatorClientTotal !== undefined) {
    if (
      !isWithinInquiryFieldLimit(
        payload.calculatorClientTotal,
        INQUIRY_FIELD_LIMITS.calculatorClientTotal,
      )
    ) {
      fieldErrors["calculatorClientTotal"] = "too_long";
    }
  }
}

function validateCalculatorPresence(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  const hasBranch = payload.calculatorBranch !== undefined;
  const hasAnswers = payload.calculatorAnswersJson !== undefined;
  const any =
    hasBranch || hasAnswers || payload.calculatorClientTotal !== undefined;
  if (!any || (hasBranch && hasAnswers)) {
    return;
  }
  if (!hasBranch) fieldErrors["calculatorBranch"] = "required";
  if (!hasAnswers) fieldErrors["calculatorAnswersJson"] = "required";
}

function validateCalculatorBranch(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  const branch = payload.calculatorBranch;
  if (branch === undefined) {
    return;
  }
  if (!isBranchId(branch)) {
    fieldErrors["calculatorBranch"] = "invalid";
    return;
  }
  if (payload.serviceCategory !== calculatorBranchToServiceCategory(branch)) {
    fieldErrors["serviceCategory"] = "mismatch";
  }
}

/**
 * Populates {@link fieldErrors} for an inquiry payload.
 *
 * @param payload - Parsed inquiry fields.
 * @param fieldErrors - Mutable error map for the API door.
 */
export function applyInquiryFieldValidation(
  payload: InquiryPayload,
  fieldErrors: Record<string, string>,
): void {
  validateIdentityFields(payload, fieldErrors);
  validateLocationAndMessage(payload, fieldErrors);
  validateServiceCategory(payload, fieldErrors);
  validateCalculatorSizes(payload, fieldErrors);
  validateCalculatorPresence(payload, fieldErrors);
  validateCalculatorBranch(payload, fieldErrors);
}
