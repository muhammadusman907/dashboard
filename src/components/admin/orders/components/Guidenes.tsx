'use client'

import { AlertCircle, UserPlus, ArrowRight } from 'lucide-react'
import { Alert, AlertDescription } from '../../../ui/alert'
import { Button } from '../../../ui/button'
import { Link } from 'react-router-dom'

const EnhancedRegistrationAlert = () => {
  return (
    <div className="mb-6">
      <Alert className="border-amber-200 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="font-medium mb-1">
                Employee Registration Requirement
              </p>
              <p className="text-sm">
                Before registering an employee for courses, you must first
                create their employee profile in the system.
              </p>
            </div>
            <Link to="/admin/employees/add">
              <Button
                size="sm"
                className="ml-4 bg-amber-600 hover:bg-amber-700 text-white"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                <Link to="/admin/employee/add"></Link>Add Employee
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}

export default EnhancedRegistrationAlert
