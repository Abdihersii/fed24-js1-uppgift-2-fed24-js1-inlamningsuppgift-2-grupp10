// Validering av namn (ska inte vara tomt)
export const validateName = (name: string): string | null => {
    if (!name.trim()) {
      return "Namnet får inte vara tomt";
    }
    return null;
  };
  
  // Validering av adress (ska inte vara tomt)
  export const validateAddress = (address: string): string | null => {
    if (!address.trim()) {
      return "Adressen får inte vara tom";
    }
    return null;
  };
  
  // Validering av postnummer (ska vara 3 siffror följt av ett mellanslag och 2 siffror)
  export const validatePostcode = (postcode: string): string | null => {
    const postcodePattern = /^[0-9]{3} ?[0-9]{2}$/;
    if (!postcodePattern.test(postcode)) {
      return "Postnumret är inte i korrekt format";
    }
    return null;
  };
  
  // Validering av telefonnummer (ska vara 10 siffror och ENDAST siffror)
  export const validatePhone = (phone: string): string | null => {
    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(phone)) {
      return "Telefonnumret kan bara innehålla siffror";
    }
    return null;
  };
  
  // Validering av e-postadress (ska följa korrekt format)
  export const validateEmail = (email: string): string | null => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      return "E-posten är inte i korrekt format";
    }
    return null;
  };
  
  // Funktion som sammanställer alla valideringar
  export const validateForm = (formData: { name: string, address: string, postcode: string, phone: string, email: string }): string[] => {
    const errors: string[] = [];
    
    const nameError = validateName(formData.name);
    if (nameError) errors.push(nameError);
  
    const addressError = validateAddress(formData.address);
    if (addressError) errors.push(addressError);
  
    const postcodeError = validatePostcode(formData.postcode);
    if (postcodeError) errors.push(postcodeError);
  
    const phoneError = validatePhone(formData.phone);
    if (phoneError) errors.push(phoneError);
  
    const emailError = validateEmail(formData.email);
    if (emailError) errors.push(emailError);
  
    return errors;
  };
  
 
