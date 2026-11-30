"use client";

import Swal from "sweetalert2";

type ConfirmationOptions = {
  title: string;
  text: string;
  confirmButtonText: string;
  confirmButtonColor?: string;
  icon: "question" | "warning";
};

export async function confirmAdminAction({
  title,
  text,
  confirmButtonText,
  confirmButtonColor = "#991b1b",
  icon,
}: ConfirmationOptions) {
  const confirmation = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: "Cancelar",
    confirmButtonColor,
    reverseButtons: true,
    focusCancel: true,
  });
  return confirmation.isConfirmed;
}
