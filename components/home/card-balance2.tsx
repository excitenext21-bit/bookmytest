import {Card, Text} from '@nextui-org/react';
import React from 'react';
import {Community} from '../icons/community';
import {Box} from '../styles/box';
import {Flex} from '../styles/flex';

interface CardBalance2Props {
   profileCount: number; // Assuming count is of type number
 }



export const CardBalance2: React.FC<CardBalance2Props> = ({profileCount}) => {
   return (
      <Card
         css={{
            mw: '375px',
            bg: '$purple600',
            borderRadius: '$xl',
            px: '$6',
         }}
      >
         <Card.Body css={{py: '$14'}}>
            <Flex css={{gap: '$5'}}>
               {/* <Community color={'$accents9'} /> */}
               <Flex direction={'column'}>
                  <Text span css={{color: 'white', fontWeight:'bold'}}>
                     Profiles
                  </Text>
               </Flex>
            </Flex>
            <Flex css={{gap: '$6', py: '$4'}} align={'center'}>
               <Text span size={'$xl'}       css={{ color: 'white' }} weight={'semibold'}>
                  {profileCount}
               </Text>
               
            </Flex>
            <Flex css={{gap: '$12'}} align={'center'}>  
               <Box>
                  <Text
                     span
                     size={'$xs'}
                     css={{color: '$green600'}}
                     weight={'semibold'}
                  >
                     {'⭐'}
                  </Text>
                  <Text span size={'$xs'}       css={{ color: 'white' }}>
                     View All Profiles
                  </Text>
               </Box>
            </Flex>
         </Card.Body>
      </Card>
   );
};
