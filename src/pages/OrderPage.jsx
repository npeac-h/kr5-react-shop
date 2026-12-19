import { useState } from "react";
import { submitOrder } from "../api/productsApi";
import { validateOrderForm } from "../utils/formValidation";
import { formatPrice } from "../utils/productUtils";
import FormField from "../components/FormField";

const initialForm = {
  customerName: "",
  phone: "",
  email: "",
  comment: "",
  agreed: false,
};

export default function OrderPage({ cartItems, onClearCart, onOrderCreated }) {
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === "checkbox" ? checked : value;
    const nextValues = { ...values, [name]: nextValue };
    setValues(nextValues);

    if (touched[name]) {
      setErrors(validateOrderForm(nextValues));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validateOrderForm(values));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateOrderForm(values);
    setErrors(validationErrors);
    setTouched({
      customerName: true,
      phone: true,
      email: true,
      comment: true,
      agreed: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setCreatedOrder(null);

    try {
      const payload = {
        ...values,
        items: cartItems.map((item) => ({
          productId: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
        })),
      };
      const result = await submitOrder(payload);
      setCreatedOrder(result);
      onOrderCreated?.(result);
      setValues(initialForm);
      setTouched({});
      setErrors({});
      if (cartItems.length > 0 && onClearCart) {
        onClearCart();
      }
    } catch (err) {
      setSubmitError(err.message || "Не удалось отправить заявку");
      if (err.fields && Object.keys(err.fields).length > 0) {
        setErrors((prev) => ({ ...prev, ...err.fields }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="page">
      <h1>Оформление заявки</h1>
      <p className="page-lead">
        Заполните контактные данные — мы свяжемся с вами для подтверждения заказа или консультации.
      </p>

      {cartItems.length > 0 && (
        <div className="order-summary-box">
          <strong>Товаров в заявке: {cartItems.length}</strong> · Итого: {formatPrice(cartTotal)}
        </div>
      )}

      {createdOrder && (
        <div className="success-banner" role="status">
          <strong>Заявка #{createdOrder.id} успешно отправлена!</strong>
          <p>
            Имя: {createdOrder.customerName} · Телефон: {createdOrder.phone}
          </p>
        </div>
      )}

      {submitError && (
        <div className="error-banner" role="alert">
          {submitError}
        </div>
      )}

      <form className="order-form" onSubmit={handleSubmit} noValidate>
        <FormField
          id="customerName"
          label="Ваше имя *"
          value={values.customerName}
          placeholder="Колышницына Анастасия"
          error={errors.customerName}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <FormField
          id="phone"
          label="Телефон *"
          type="tel"
          value={values.phone}
          placeholder="+7 (999) 123-45-67"
          error={errors.phone}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <FormField
          id="email"
          label="Электронная почта *"
          type="email"
          value={values.email}
          placeholder="student@example.com"
          error={errors.email}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <FormField
          id="comment"
          label="Комментарий к заявке (можно указать промокод HOME10)"
          as="textarea"
          rows={3}
          value={values.comment}
          placeholder="Укажите удобное время звонка или промокод"
          error={errors.comment}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <div className={`form-checkbox ${errors.agreed ? "has-error" : ""}`}>
          <label>
            <input
              type="checkbox"
              name="agreed"
              checked={values.agreed}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <span>Я согласен(на) на обработку персональных данных *</span>
          </label>
          {errors.agreed && (
            <span className="field-error" role="alert">
              {errors.agreed}
            </span>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Отправка..." : "Отправить заявку"}
        </button>
      </form>
    </div>
  );
}