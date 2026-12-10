export function validateOrderForm(values) {
  const errors = {};

  if (!values.customerName || !values.customerName.trim()) {
    errors.customerName = "Введите ваше имя";
  } else if (values.customerName.trim().length < 2) {
    errors.customerName = "Имя должно содержать минимум 2 символа";
  }

  const digits = (values.phone || "").replace(/\D/g, "");
  if (!digits) {
    errors.phone = "Введите номер телефона";
  } else if (digits.length < 10) {
    errors.phone = "Введите корректный номер телефона (не менее 10 цифр)";
  }

  const email = (values.email || "").trim();
  if (!email) {
    errors.email = "Введите адрес электронной почты";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Введите корректный email";
  }

  if (!values.agreed) {
    errors.agreed = "Необходимо подтвердить согласие на обработку данных";
  }

  return errors;
}
