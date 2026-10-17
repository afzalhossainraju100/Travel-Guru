export const validateContact = (contact) => {
  const errors = {};
  if (contact.name.trim().length < 2) errors.name = "Enter the traveler's name.";
  if (!/^[+\d][\d\s-]{5,}$/.test(contact.phone.trim())) errors.phone = "Enter a valid phone number.";
  return errors;
};
