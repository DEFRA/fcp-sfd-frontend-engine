/**
 * Base presenter for formatting data for display
 */

/**
 * Formats the business name into back link text.
 * If the business name is greater than 50 characters, it will be truncated with an ellipsis.
*/
const BACK_LINK_DISPLAY_MAX = 50

export const formatBackLink = (businessName) => {
  if (businessName.length > BACK_LINK_DISPLAY_MAX) {
    return `Back to ${businessName.slice(0, BACK_LINK_DISPLAY_MAX)}…`
  }
  return `Back to ${businessName}`
}

/**
 * The first time a user loads the phone numbers change page they won't have entered any data, so a payload
 * or a changedNumber won't be present. If a user has a validation issue then we want to replay the payload data to them.
 * We check if payload is not undefined because it could be a user has removed the 'mobile' number for example but
 * incorrectly entered the telephone number so the payload for this would appear as an empty string.
 *
 * Payload is the priority to check and then after that if changedNumber is present then we display that value.
 *
 * @private
 */
export const formatNumber = (payloadNumber, changedNumber, originalNumber) => {
  if (payloadNumber !== undefined) {
    return payloadNumber
  }

  if (changedNumber !== undefined) {
    return changedNumber
  }

  return originalNumber
}

/**
 * Builds date of birth values for the form inputs.
 *
 * Values coming from `payloadDob` are always strings (they come from the form).
 * `changedDob` is saved payload data, so these values are also strings.
 *
 * The original date of birth value comes from the DAL and isn’t a string.
 * When falling back to those values we explicitly convert them to strings
 * so all sources are normalised and safe to use in inputs.
 *
 * Null values are handled to avoid showing 'null' in the UI.
 */
const formatDatePart = (changed, original) => {
  return changed ?? original?.toString() ?? ''
}

export const formatDateInputValues = (payloadDob, changedDob, originalDob) => {
  if (payloadDob) {
    return {
      day: payloadDob.day ?? '',
      month: payloadDob.month ?? '',
      year: payloadDob.year ?? ''
    }
  }

  return {
    day: formatDatePart(changedDob?.day, originalDob?.day),
    month: formatDatePart(changedDob?.month, originalDob?.month),
    year: formatDatePart(changedDob?.year, originalDob?.year)
  }
}

/**
 * Formats a date as a long-form UK date string, e.g. "5 April 1990".
 * Accepts a Date object or any value that can be passed to new Date().
 * Returns null if no date is provided.
 */
export const formatLongDate = (date) => {
  if (date === null || date === undefined || date === '') {
    return null
  }

  const localDate = new Date(date)

  // new Date() on an unrecognisable value doesn't throw, it just produces NaN when you call getTime()
  if (Number.isNaN(localDate.getTime())) {
    return null
  }

  return localDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  })
}

/**
 * Shared helper used by base presenters to sort validation errors so they
 * appear in the same order as the sections and fields shown on a Fix List page.
 *
 * Fix List pages are built dynamically depending on:
 * - which sections need fixing, and
 * - which field the user originally selected.
 *
 * Because of that, we can’t rely on the order of the validation object.
 * We need to deliberately sort the errors so they match:
 *   1. The order the sections appear on the page, and
 *   2. The logical order of fields within each section.
 *
 * This function keeps that logic in one reusable place so it can be used
 * by Business, Personal, or any future Fix List presenter.
 *
 * It returns a new errors object keyed by field name, with keys inserted in
 * the correct display order for the UI. This lets views use it directly for
 * inline messages (`errors.businessName.text`) and the error summary, which
 * iterates the object in insertion order. Each error value is kept as-is.
 *
 * Any errors for fields not covered by the section ordering are appended
 * after the ordered ones, in their original order, so none are lost.
 */
export const sortErrorsBySectionOrder = (errors, orderedSectionsToFix, SECTION_FIELD_ORDER) => {
  const sortedErrors = {}

  for (const section of orderedSectionsToFix) {
    // A section (i.e 'address') can have multiple fields (i.e 'line1', 'line2', 'line3')
    const fieldsInSection = SECTION_FIELD_ORDER[section] || []

    for (const field of fieldsInSection) {
      // Skip fields already added, in case a field is listed in more than one section
      if (errors[field] && !(field in sortedErrors)) {
        sortedErrors[field] = errors[field]
      }
    }
  }

  // Append any errors not covered by the section ordering so none are dropped from the summary
  for (const [field, error] of Object.entries(errors)) {
    if (error && !(field in sortedErrors)) {
      sortedErrors[field] = error
    }
  }

  return sortedErrors
}
