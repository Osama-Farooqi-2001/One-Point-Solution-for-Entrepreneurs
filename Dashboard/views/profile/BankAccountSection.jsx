import React, { useEffect, useState } from "react";
import {
  fetchBankAccount,
  updateBankAccount,
} from "../../../src/api/profilesApi";
import { fetchBankNames } from "../../../src/api/banksApi";
import { getApiErrorMessage, getApiFieldErrors } from "../../../src/api/authApi";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { useToast } from "../../../src/components/ui/ToastProvider";
import BankDetailsForm, {
  isBankComplete,
  writeBankLockFlag,
} from "../../components/profiles/BankDetailsForm";

function validateBank(form) {
  const errors = {};
  if (!form.accountTitle.trim()) errors.accountTitle = "Account title is required.";
  if (!form.bankName.trim()) errors.bankName = "Bank name is required.";
  if (!form.accountNumber.trim()) errors.accountNumber = "Account number is required.";
  if (!form.iban.trim()) errors.iban = "IBAN is required.";
  else if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/i.test(form.iban.replace(/\s+/g, ""))) {
    errors.iban = "Enter a valid IBAN.";
  }
  return errors;
}

export default function BankAccountSection() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    accountTitle: "",
    bankName: "",
    accountNumber: "",
    iban: "",
  });
  const [bankOptions, setBankOptions] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([fetchBankAccount(), fetchBankNames()])
      .then(([data, banks]) => {
        if (cancelled) return;
        const bankName = data.bankName ?? "";
        const options = [...banks];
        // Keep a previously saved custom bank visible in the list.
        if (bankName && !options.includes(bankName)) {
          options.unshift(bankName);
        }
        setBankOptions(options);
        const nextForm = {
          accountTitle: data.accountTitle ?? "",
          bankName,
          accountNumber: data.accountNumber ?? "",
          iban: data.iban ?? "",
        };
        setForm(nextForm);

        const complete = isBankComplete(nextForm);
        // Lock when complete details are already saved, or the server says so.
        if (complete) {
          setLocked(true);
          writeBankLockFlag();
        } else if (data.isLocked) {
          setLocked(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getApiErrorMessage(err, "Unable to load bank account details."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setError("");
    setSuccess("");
  };

  const handleBankChange = (bankName) => {
    setForm((prev) => ({ ...prev, bankName }));
    setFieldErrors((prev) => ({ ...prev, bankName: undefined }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (locked) return;
    setError("");
    setSuccess("");
    const errors = validateBank(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const updated = await updateBankAccount(form);
      const nextForm = {
        accountTitle: updated.accountTitle ?? form.accountTitle,
        bankName: updated.bankName ?? form.bankName,
        accountNumber: updated.accountNumber ?? form.accountNumber,
        iban: updated.iban ?? form.iban,
      };
      setForm(nextForm);
      if (isBankComplete(nextForm)) {
        writeBankLockFlag();
        setLocked(true);
      }
      showToast("Bank details saved and locked.");
    } catch (err) {
      const apiFields = getApiFieldErrors(err);
      if (Object.keys(apiFields).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...apiFields }));
      }
      setError(getApiErrorMessage(err, "Unable to save bank account details."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingInline label="Loading bank account details…" size="sm" />;
  }

  return (
    <BankDetailsForm
      form={form}
      bankOptions={bankOptions}
      fieldErrors={fieldErrors}
      locked={locked}
      saving={saving}
      error={error}
      success={success}
      onChange={handleChange}
      onBankChange={handleBankChange}
      onSubmit={handleSubmit}
    />
  );
}
