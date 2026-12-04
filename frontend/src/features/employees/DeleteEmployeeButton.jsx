import { useState } from 'react'
import { deleteEmployee } from '@/api/employees'
import { ErrorAlert } from '@/components/ErrorAlert'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

export function DeleteEmployeeButton({ employee, onDeleted, size }) {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  function changeOpen(nextOpen) {
    setOpen(nextOpen)
    setError(null)
  }

  async function confirm() {
    setDeleting(true)
    setError(null)
    try {
      await deleteEmployee(employee.id)
      setOpen(false)
      onDeleted()
    } catch (failure) {
      setError(failure)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size={size} aria-label={`Delete ${employee.full_name}`}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {employee.full_name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the record and cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <ErrorAlert error={error} />}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={confirm} disabled={deleting}>
            Delete employee
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
