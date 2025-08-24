import React, { useMemo } from 'react'
// import {
//   ColumnDef,
//   getCoreRowModel,
//   useReactTable,
// } from '@tanstack/react-table'

// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from '../../ui/tooltip'

import { ScrollArea, ScrollBar } from '../../ui/scroll-area'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { Badge } from '../../ui/Badge'
// import { customTruncateHandler } from '../../utils/helper'
// import { IGetQuizDetailsData } from '../../../app/types'
import { useUserActivityQuizDetailReportQuery } from '../../../app/services/user-activity'
// import { RootState } from '../../../app/store'
// import { useAppSelector } from '../../../app/hooks'
import { CheckCircle, XCircle, PieChart } from 'lucide-react'
import {
  useGetUserQuery,
  useGetWorkerProfileQuery,
} from '../../../app/services/api'
import { dateToUSFormat, secondsToHMS } from '../../utils/helper'

// Type definitions
interface EnrolledUsersType {
  user_id: number
  cid: number
  ucid: number
  quiz_id: number
}

interface Answer {
  id: number
  correct: number
  text?: string
}

interface QuizDataItem {
  question: string
  question_time: string | number
  select_answer: number
  answers: Answer[]
  points: number
  start_date: string
}

interface UserData {
  response: {
    main: {
      full_name: string
    }
  }
}

interface TimeCategory {
  label: string
  color: string
  textColor: string
}

interface Analytics {
  totalTime: number
  totalQuestions: number
  correctAnswers: number
  incorrectAnswers: number
  totalPoints: number
  earnedPoints: number
  timePercentages: Array<
    QuizDataItem & {
      timePercentage: number
      timeMinutes: number
      isCorrect: boolean
      questionNumber: number
    }
  >
  averageTimePerQuestion: number
  accuracy: number
  scorePercentage: number
}

export default function QuizDetailTable({
  user_id,
  cid,
  ucid,
  quiz_id,
}: EnrolledUsersType) {
  // API calls
  const { currentData: userData }: any = location.pathname.includes('admin/')
    ? useGetUserQuery(user_id)
    : useGetWorkerProfileQuery(user_id)

  const { currentData, isFetching }: any = useUserActivityQuizDetailReportQuery(
    {
      user_id,
      cid,
      ucid,
      quiz_id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const userProgressData: QuizDataItem[] = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData.response?.data
      : []
  }, [currentData?.response])
  return (
    <>
      {isFetching ? (
        <div className="h-[60vh] flex items-center justify-center bg-white font-sans">
          <div className="text-center">
            <div className="w-16 h-16 border-8 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
            <div className="mt-5 text-gray-600 text-base">Loading...</div>
          </div>
        </div>
      ) : (
        <ScrollArea className="w-full h-[500px] overflow-y-scroll">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {userProgressData.length > 0 && userData && (
            <QuizPerformanceReport
              quizData={userProgressData}
              userData={userData}
            />
          )}
        </ScrollArea>
      )}
    </>
  )
}

function QuizPerformanceReport({
  quizData,
  userData,
}: {
  quizData: QuizDataItem[]
  userData: UserData
}) {
  const analytics: Analytics = useMemo(() => {
    const totalTime = quizData.reduce(
      (sum, item) => sum + parseInt(String(item.question_time)),
      0
    )
    const totalQuestions = quizData.length

    // Fixed logic to check if answer is correct
    const correctAnswers = quizData.filter((item) => {
      const selectedAnswer = item.answers.find(
        (answer) => answer.id === item.select_answer
      )
      return selectedAnswer && selectedAnswer.correct === 1
    }).length

    const totalPoints = quizData.reduce((sum, item) => sum + item.points, 0)

    // Fixed logic for earned points
    const earnedPoints = quizData
      .filter((item) => {
        const selectedAnswer = item.answers.find(
          (answer) => answer.id === item.select_answer
        )
        return selectedAnswer && selectedAnswer.correct === 1
      })
      .reduce((sum, item) => sum + item.points, 0)

    const timePercentages = quizData.map((item, index) => {
      const selectedAnswer = item.answers.find(
        (answer) => answer.id === item.select_answer
      )
      const isCorrect = !!(selectedAnswer && selectedAnswer.correct === 1)

      return {
        ...item,
        timePercentage:
          (parseInt(String(item.question_time)) / totalTime) * 100,
        timeMinutes: parseInt(String(item.question_time)),
        isCorrect: isCorrect,
        questionNumber: index + 1,
      }
    })

    const averageTimePerQuestion = totalTime / totalQuestions
    const accuracy = (correctAnswers / totalQuestions) * 100
    const scorePercentage = (earnedPoints / totalPoints) * 100

    return {
      totalTime,
      totalQuestions,
      correctAnswers,
      incorrectAnswers: totalQuestions - correctAnswers,
      totalPoints,
      earnedPoints,
      timePercentages,
      averageTimePerQuestion,
      accuracy,
      scorePercentage,
    }
  }, [quizData])

  const getTimeCategory = (timeMinutes: number): TimeCategory => {
    if (timeMinutes <= 2)
      return {
        label: 'Quick',
        color: 'bg-green-500',
        textColor: 'text-green-700',
      }
    if (timeMinutes <= 4)
      return {
        label: 'Average',
        color: 'bg-yellow-500',
        textColor: 'text-yellow-700',
      }
    return { label: 'Slow', color: 'bg-red-500', textColor: 'text-red-700' }
  }

  const cleanQuestionText = (question: string): string => {
    // Remove HTML tags and extra formatting
    return question
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Detailed Question Analysis */}
        <Card className="bg-white shadow-lg border-0 mb-10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-purple-600" />
              User Statistics: {userData.response.main.full_name}
            </CardTitle>
            <span className=" font-bold text-lg pt-2">
              {dateToUSFormat(quizData[0].start_date)}
            </span>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Question
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">
                      Time
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">
                      Points
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.timePercentages.map((item, index) => {
                    const timeCategory = getTimeCategory(item.timeMinutes)
                    return (
                      <tr
                        key={index}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              Q{index + 1}
                            </span>
                            <span className="text-sm text-gray-600 truncate max-w-md">
                              {cleanQuestionText(item.question).substring(
                                0,
                                60
                              )}
                              ...
                            </span>
                          </div>
                        </td>
                        <td className="text-center py-3 px-4">
                          <Badge
                            variant="outline"
                            className={`${timeCategory.textColor} border-current`}
                          >
                            {secondsToHMS(item.timeMinutes)}
                          </Badge>
                        </td>
                        <td className="text-center py-3 px-4">
                          {item.isCorrect ? (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Correct
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                              <XCircle className="h-3 w-3 mr-1" />
                              Incorrect
                            </Badge>
                          )}
                        </td>
                        <td className="text-center py-3 px-4 font-medium text-gray-900">
                          {item.isCorrect ? item.points : 0}/{item.points}
                        </td>
                      </tr>
                    )
                  })}
                  {/* Total Summary Row */}
                  <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">TOTAL</span>
                        <span className="text-sm text-gray-600">
                          {analytics.totalQuestions} Questions
                        </span>
                      </div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <Badge
                        variant="outline"
                        className="text-blue-700 border-blue-700 font-semibold"
                      >
                        {secondsToHMS(analytics.totalTime)}
                      </Badge>
                    </td>
                    <td className="text-center py-4 px-4">
                      <div className="flex justify-center gap-2">
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          {analytics.correctAnswers}
                        </Badge>
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                          <XCircle className="h-3 w-3 mr-1" />
                          {analytics.incorrectAnswers}
                        </Badge>
                      </div>
                    </td>
                    <td className="text-center py-4 px-4 font-bold text-gray-900">
                      {analytics.earnedPoints}/{analytics.totalPoints}
                      <div className="text-xs text-gray-600 mt-1">
                        ({analytics.scorePercentage.toFixed(1)}%)
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
